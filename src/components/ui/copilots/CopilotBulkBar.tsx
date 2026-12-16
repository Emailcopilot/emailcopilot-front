"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  Archive,
  ArchiveRestore,
  Copy,
  Loader2,
  MoreHorizontal,
  Pause,
  Play,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { copilotsApi } from "@/lib/api";
import type { Copilot } from "@/components/layout/features/copilots/CopilotTable";
import {
  currentPlanId,
  emailQuota,
  higherTiers,
  isCopilotLimitError,
} from "@/lib/limits";
import { useBilling } from "@/lib/useBilling";
import EmailLimitDialog from "@/components/ui/limits/EmailLimitDialog";
import { useI18n } from "@/lib/i18n";

export type BulkAction =
  | "pause"
  | "resume"
  | "archive"
  | "unarchive"
  | "duplicate"
  | "delete";

/** API status, lower-cased so "Running" / "RUNNING" still match. */
const statusOf = (c: Copilot) => String(c.status ?? "").toLowerCase();
const isRunning = (c: Copilot) =>
  statusOf(c) === "running" || statusOf(c) === "active";

// Same rule as the row menu: only fully set-up copilots can be re-launched.
const isComplete = (c: Copilot) =>
  !!c.name?.trim() &&
  c.emailAccountId != null &&
  c.targetAudienceId != null &&
  c.templateId != null &&
  c.flightScheduleId != null;

/** Which of the selected copilots an action applies to. */
export function eligibleFor(action: BulkAction, copilots: Copilot[]): Copilot[] {
  switch (action) {
    case "pause":
      return copilots.filter(isRunning);
    case "resume":
      return copilots.filter((c) => statusOf(c) === "paused" && isComplete(c));
    case "archive":
      return copilots.filter((c) => statusOf(c) !== "archived");
    case "unarchive":
      return copilots.filter((c) => statusOf(c) === "archived");
    case "duplicate":
    case "delete":
      return copilots;
  }
}

/** Runs one action for one copilot. */
async function runOne(action: BulkAction, copilot: Copilot) {
  switch (action) {
    case "pause":
      return copilotsApi.updateStatus(copilot.id, "paused");
    case "resume":
      return copilotsApi.updateStatus(copilot.id, "active");
    case "archive":
      // A running copilot has to be paused before it can be archived.
      if (isRunning(copilot)) await copilotsApi.updateStatus(copilot.id, "paused");
      return copilotsApi.updateStatus(copilot.id, "archived");
    case "unarchive":
      // Comes back paused, so nothing starts sending by surprise.
      return copilotsApi.updateStatus(copilot.id, "paused");
    case "duplicate":
      return copilotsApi.duplicate(copilot.id);
    case "delete":
      return copilotsApi.delete(copilot.id);
  }
}

export default function CopilotBulkBar({
  selected,
  onSelectionChange,
  onDone,
  onCopilotLimit,
}: {
  /** The selected copilots (full objects, so the bar knows their status). */
  selected: Copilot[];
  onSelectionChange: (ids: Set<number>) => void;
  /** Called after an action ran, to reload the list. */
  onDone: () => void;
  /** Called when the plan's copilot allowance blocks duplicate/unarchive. */
  onCopilotLimit: () => void;
}) {
  const { t } = useI18n();
  const router = useRouter();
  const { limits, plans } = useBilling();
  const mailQuota = emailQuota(limits);
  const [confirm, setConfirm] = useState<BulkAction | null>(null);
  const [busy, setBusy] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [showEmailLimit, setShowEmailLimit] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  // A new selection cancels a pending confirmation.
  const selectionKey = selected.map((c) => c.id).join(",");
  useEffect(() => {
    setConfirm(null);
    setMoreOpen(false);
  }, [selectionKey]);

  useEffect(() => {
    if (!moreOpen) return;
    const close = (e: MouseEvent) => {
      if (!moreRef.current?.contains(e.target as Node)) setMoreOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [moreOpen]);

  if (selected.length === 0) return null;

  const count = (action: BulkAction) => eligibleFor(action, selected).length;
  const pausedIncomplete = selected.filter(
    (c) => statusOf(c) === "paused" && !isComplete(c),
  ).length;

  /** "Pause" or "Pause (2)" when it only applies to part of the selection. */
  const label = (action: BulkAction, text: string) => {
    const n = count(action);
    return n < selected.length ? `${t(text)} (${n})` : t(text);
  };

  function ask(action: BulkAction) {
    setMoreOpen(false);
    const hasNoActivePlan = !!limits && !limits.hasActivePlan;
    if ((action === "resume" || action === "duplicate") && hasNoActivePlan) {
      router.push("/dashboard/billing?required=plan");
      return;
    }
    if (action === "resume" && mailQuota?.atLimit) {
      setShowEmailLimit(true);
      return;
    }
    setConfirm(action);
  }

  async function run(action: BulkAction) {
    const targets = eligibleFor(action, selected);
    if (targets.length === 0) return;
    setBusy(true);

    const failedIds: number[] = [];
    let blockedByLimit = false;

    if (action === "duplicate" || action === "unarchive") {
      // One by one: these can hit the plan's copilot allowance, and then
      // there's no point in trying the rest.
      for (const copilot of targets) {
        if (blockedByLimit) {
          failedIds.push(copilot.id);
          continue;
        }
        try {
          await runOne(action, copilot);
        } catch (error) {
          failedIds.push(copilot.id);
          if (isCopilotLimitError(error)) blockedByLimit = true;
        }
      }
    } else {
      const results = await Promise.allSettled(
        targets.map((c) => runOne(action, c)),
      );
      results.forEach((r, i) => {
        if (r.status === "rejected") failedIds.push(targets[i].id);
      });
    }

    const done = targets.length - failedIds.length;
    if (done > 0) toast.success(successText(action, done));
    if (blockedByLimit) {
      onCopilotLimit();
    } else if (failedIds.length > 0) {
      toast.error(
        failedIds.length === 1
          ? t("1 copilot failed. It stays selected so you can try again.")
          : t("{count} copilots failed. They stay selected so you can try again.", {
              count: failedIds.length,
            }),
      );
    }

    // Keep the ones that failed selected so the user can retry.
    onSelectionChange(new Set(failedIds));
    setConfirm(null);
    setBusy(false);
    onDone();
  }

  function successText(action: BulkAction, n: number) {
    const one: Record<BulkAction, string> = {
      pause: "1 copilot paused.",
      resume: "1 copilot re-launched.",
      archive: "1 copilot archived.",
      unarchive: "1 copilot unarchived. It is paused.",
      duplicate: "1 copilot duplicated as a draft.",
      delete: "1 copilot deleted.",
    };
    const many: Record<BulkAction, string> = {
      pause: "{count} copilots paused.",
      resume: "{count} copilots re-launched.",
      archive: "{count} copilots archived.",
      unarchive: "{count} copilots unarchived. They are paused.",
      duplicate: "{count} copilots duplicated as drafts.",
      delete: "{count} copilots deleted.",
    };
    return n === 1 ? t(one[action]) : t(many[action], { count: n });
  }

  function confirmText(action: BulkAction) {
    const n = count(action);
    const one: Record<BulkAction, string> = {
      pause: "Pause 1 copilot? It stops sending until you re-launch it.",
      resume: "Re-launch 1 copilot? It starts sending again.",
      archive: "Archive 1 copilot? It stops sending.",
      unarchive: "Unarchive 1 copilot? It comes back paused.",
      duplicate: "Duplicate 1 copilot? The copy is a new draft.",
      delete: "Delete 1 copilot? This can't be undone.",
    };
    const many: Record<BulkAction, string> = {
      pause: "Pause {count} copilots? They stop sending until you re-launch them.",
      resume: "Re-launch {count} copilots? They start sending again.",
      archive: "Archive {count} copilots? They stop sending.",
      unarchive: "Unarchive {count} copilots? They come back paused.",
      duplicate: "Duplicate {count} copilots? Each copy is a new draft.",
      delete: "Delete {count} copilots? This can't be undone.",
    };
    return n === 1 ? t(one[action]) : t(many[action], { count: n });
  }

  const busyText: Record<BulkAction, string> = {
    pause: "Pausing...",
    resume: "Re-launching...",
    archive: "Archiving...",
    unarchive: "Unarchiving...",
    duplicate: "Duplicating...",
    delete: "Deleting...",
  };
  const actionText: Record<BulkAction, string> = {
    pause: "Pause",
    resume: "Re-launch",
    archive: "Archive",
    unarchive: "Unarchive",
    duplicate: "Duplicate",
    delete: "Delete",
  };
  const icons: Record<BulkAction, ReactNode> = {
    pause: <Pause size={14} />,
    resume: <Play size={14} />,
    archive: <Archive size={14} />,
    unarchive: <ArchiveRestore size={14} />,
    duplicate: <Copy size={14} />,
    delete: <Trash2 size={14} />,
  };

  const barButton =
    "flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 font-medium text-fg-2 transition-colors hover:bg-subtle hover:text-fg";
  // The actions shown right in the bar; Duplicate and Delete live under "More".
  const inline: BulkAction[] = ["pause", "resume", "archive", "unarchive"];

  return (
    <>
      <div
        role="toolbar"
        aria-label="Bulk actions"
        className="mb-3 flex min-h-14 w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-primary/20 bg-primary-light py-1.5 pl-4 pr-2 text-sm text-fg sm:flex-nowrap"
      >
        {confirm ? (
          <>
            <span className="w-full py-1 sm:w-auto sm:py-0 sm:whitespace-nowrap">
              {confirmText(confirm)}
            </span>
            <button
              type="button"
              onClick={() => setConfirm(null)}
              disabled={busy}
              className="ml-auto shrink-0 rounded-lg px-3 sm:ml-0 py-1.5 font-medium text-fg-muted transition-colors hover:bg-subtle hover:text-fg disabled:opacity-50"
            >
              {t("Cancel")}
            </button>
            <button
              type="button"
              onClick={() => run(confirm)}
              disabled={busy}
              className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 font-medium transition-colors disabled:opacity-70 ${
                confirm === "delete"
                  ? "bg-red-600 text-white hover:bg-red-700"
                  : "bg-primary text-white hover:bg-primary-hover"
              }`}
            >
              {busy ? <Loader2 size={14} className="animate-spin" /> : icons[confirm]}
              {busy ? t(busyText[confirm]) : t(actionText[confirm])}
            </button>
          </>
        ) : (
          <>
            <span className="whitespace-nowrap font-medium">
              {t("{count} selected", { count: selected.length })}
            </span>
            <span className="hidden h-5 w-px shrink-0 bg-line sm:block" />
            <div className="order-last flex w-full flex-wrap items-center gap-1 sm:order-none sm:w-auto sm:flex-nowrap">
              {inline.map((action) =>
                count(action) > 0 ? (
                  <button
                    key={action}
                    type="button"
                    onClick={() => ask(action)}
                    className={barButton}
                  >
                    {icons[action]} {label(action, actionText[action])}
                  </button>
                ) : null,
              )}
              {pausedIncomplete > 0 && count("resume") === 0 && (
                <span
                  className="whitespace-nowrap px-2 text-xs text-fg-subtle"
                  title={t("Complete all setup steps before re-launching")}
                >
                  {t("Can't re-launch: setup not complete")}
                </span>
              )}
            </div>
            <div ref={moreRef} className="relative ml-auto shrink-0 sm:ml-0">
              <button
                type="button"
                onClick={() => setMoreOpen((o) => !o)}
                aria-label={t("More actions")}
                aria-expanded={moreOpen}
                className="rounded-lg p-1.5 text-fg-2 transition-colors hover:bg-subtle hover:text-fg"
              >
                <MoreHorizontal size={16} />
              </button>
              {moreOpen && (
                <div className={`absolute right-0 top-full z-50 mt-1 w-44 overflow-hidden rounded-xl border border-line bg-surface py-1 text-fg shadow-lg`}>
                  <button
                    type="button"
                    onClick={() => ask("duplicate")}
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-fg-2 transition-colors hover:bg-subtle"
                  >
                    <Copy size={13} /> {t("Duplicate")}
                  </button>
                  <div className="my-1 border-t border-line-subtle" />
                  <button
                    type="button"
                    onClick={() => ask("delete")}
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    <Trash2 size={13} /> {t("Delete")}
                  </button>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => onSelectionChange(new Set())}
              aria-label="Clear selection"
              className="shrink-0 rounded-lg p-1.5 text-fg-subtle transition-colors hover:bg-subtle hover:text-fg"
            >
              <X size={16} />
            </button>
          </>
        )}
      </div>

      {showEmailLimit &&
        createPortal(
          <EmailLimitDialog
            open
            currentPlanId={currentPlanId(limits)}
            used={mailQuota?.used ?? 0}
            max={mailQuota?.max ?? 0}
            resetAt={mailQuota?.resetAt ?? null}
            tiers={higherTiers(plans, currentPlanId(limits))}
            onClose={() => setShowEmailLimit(false)}
          />,
          document.body,
        )}
    </>
  );
}
