"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, ChevronLeft, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { leadsApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { isDemoMutationBlocked } from "@/lib/demo/demo-storage";
import type { Lead } from "@/lib/types";
import {
  LEAD_STATUS_FAMILIES,
  LEAD_STATUS_LABELS,
  canSetStatus,
  copilotStatusOf,
  formatFollowUpDate,
  isSetterStatus,
  shownStatusOf,
} from "@/lib/lead-statuses";
import LeadStatus from "./LeadStatus";

const SETTER_FAMILIES = LEAD_STATUS_FAMILIES.filter((f) => f.key !== "automatic");

export type LeadPatch = Partial<
  Pick<Lead, "status" | "setterStatus" | "followUpDate" | "suppressed">
>;

/**
 * Saves a setter status (or clears it with null) and shows the toasts.
 * Not interested offers to exclude the lead too (Freedcamp Task 7).
 */
export function useSetterStatus(onUpdated: (id: number, patch: LeadPatch) => void) {
  const { t } = useI18n();

  async function exclude(lead: Lead) {
    try {
      await leadsApi.updateDoNotContact(lead.id, true);
      onUpdated(lead.id, { suppressed: true });
      toast.success(
        t("{email} is excluded. You won't email them again.", { email: lead.email }),
      );
    } catch {
      toast.error(t("Failed to update lead."));
    }
  }

  return async function apply(
    lead: Lead,
    status: string | null,
    followUpDate?: string | null,
  ): Promise<boolean> {
    if (isDemoMutationBlocked()) {
      toast.error(t("Demo mode is read only. Create your own item to start."));
      return false;
    }
    try {
      await leadsApi.setStatus(lead.id, status, status === "follow_up" ? followUpDate : null);
      onUpdated(lead.id, {
        status: status ?? copilotStatusOf(lead),
        setterStatus: status,
        followUpDate: status === "follow_up" ? followUpDate || null : null,
      });
      if (status === "not_interested" && !lead.suppressed) {
        toast(t("Marked as not interested."), {
          description: t("Also exclude {email}?", { email: lead.email }),
          action: { label: t("Exclude"), onClick: () => exclude(lead) },
          // "No" just closes the toast: the lead stays Not interested, not excluded.
          cancel: { label: t("No"), onClick: () => {} },
          duration: 8000,
          classNames: {
            // Sonner's own button style beats btn-cta, so the gradients are forced here. Leave out
            // background-position: forcing it too would freeze the btn-cta hover animation.
            actionButton:
              "btn-cta !h-8 !rounded-lg !border !border-transparent !px-3 !text-[13px] !font-medium !text-white ![background-image:var(--btn-gradient)] ![background-size:200%_200%] ![background-origin:border-box] ![background-repeat:no-repeat] [&:hover]:![background-image:linear-gradient(86.91deg,var(--color-primary),var(--color-secondary),var(--color-light),var(--color-secondary),var(--color-primary))] [&:hover]:![background-size:300%_300%]",
            cancelButton:
              "!h-8 !bg-transparent !px-2 !text-[13px] !font-medium !text-fg-muted hover:!text-fg",
          },
        });
      } else if (status === null) {
        toast.success(t("Status cleared. The copilot status shows again."));
      } else {
        toast.success(
          t("Status changed to {status}.", { status: t(LEAD_STATUS_LABELS[status] ?? status) }),
        );
      }
      return true;
    } catch {
      toast.error(t("Failed to update lead."));
      return false;
    }
  };
}

/** The list of setter statuses (+ Clear status) with an optional date step for Follow-up. */
export function SetterStatusOptions({
  lead,
  onPick,
  onBack,
}: {
  lead: Lead;
  onPick: (status: string | null, followUpDate?: string | null) => void;
  /** Shows a back arrow (used inside the three-dot menu). */
  onBack?: () => void;
}) {
  const { t } = useI18n();
  const current = isSetterStatus(shownStatusOf(lead)) ? shownStatusOf(lead) : null;
  const [askDate, setAskDate] = useState(false);
  const [date, setDate] = useState(lead.followUpDate?.slice(0, 10) ?? "");

  if (askDate) {
    return (
      <div className="w-56 p-3">
        <button
          type="button"
          onMouseDown={(e) => {
            e.stopPropagation();
            setAskDate(false);
          }}
          className="mb-2 flex items-center gap-1 text-xs font-medium text-fg-muted hover:text-fg-2"
        >
          <ChevronLeft size={14} />
          {t("Follow-up")}
        </button>
        <label className="mb-1 block text-xs text-fg-muted">
          {t("Follow-up date (optional)")}
        </label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          onMouseDown={(e) => e.stopPropagation()}
          className="w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 text-sm text-fg outline-none focus:border-line-strong"
        />
        <button
          type="button"
          onMouseDown={(e) => {
            e.stopPropagation();
            onPick("follow_up", date || null);
          }}
          className="mt-3 w-full rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          {t("Save")}
        </button>
      </div>
    );
  }

  return (
    <div className="w-56 py-1">
      {onBack && (
        <button
          type="button"
          onMouseDown={(e) => {
            e.stopPropagation();
            onBack();
          }}
          className="flex w-full items-center gap-1 px-3 py-2 text-xs font-medium text-fg-muted hover:text-fg-2"
        >
          <ChevronLeft size={14} />
          {t("Status")}
        </button>
      )}
      {SETTER_FAMILIES.map((family) => (
        <div key={family.key} className="py-0.5">
          <div className="flex items-center gap-1.5 px-3 pb-0.5 pt-1.5 text-[11px] font-semibold uppercase tracking-wide text-fg-subtle">
            <span className={`h-1.5 w-1.5 rounded-full ${family.dotClassName}`} />
            {t(family.label)}
          </div>
          {family.statuses.map((status) => (
            <button
              key={status}
              type="button"
              role="menuitemradio"
              aria-checked={current === status}
              onMouseDown={(e) => {
                e.stopPropagation();
                if (status === "follow_up") setAskDate(true);
                else onPick(status);
              }}
              className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-[13px] font-medium transition-colors ${
                current === status ? "bg-blue-50 text-blue-600" : "text-fg-2 hover:bg-subtle"
              }`}
            >
              {t(LEAD_STATUS_LABELS[status])}
              {current === status && <Check size={14} />}
            </button>
          ))}
        </div>
      ))}
      {current && (
        <>
          <div className="my-1 border-t border-line-subtle" />
          <button
            type="button"
            onMouseDown={(e) => {
              e.stopPropagation();
              onPick(null);
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] font-medium text-fg-2 hover:bg-subtle"
          >
            <RotateCcw size={13} />
            {t("Clear status")}
          </button>
        </>
      )}
    </div>
  );
}

/**
 * Status badge for a lead. Once the copilot has sent the email it opens the
 * setter statuses; a Follow-up date shows under the badge.
 */
export default function LeadStatusCell({
  lead,
  onUpdated,
  isSmall,
}: {
  lead: Lead;
  onUpdated: (id: number, patch: LeadPatch) => void;
  isSmall?: boolean;
}) {
  const { t, locale } = useI18n();
  const apply = useSetterStatus(onUpdated);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const status = shownStatusOf(lead);
  const editable = canSetStatus(lead);

  useEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    const update = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0) return;
      const width = 224;
      const height = panelRef.current?.offsetHeight ?? 330;
      const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
      const below = rect.bottom + 4;
      const top =
        below + height > window.innerHeight - 8 ? Math.max(8, rect.top - height - 4) : below;
      setPos({ top, left });
    };
    update();
    const raf = requestAnimationFrame(update);
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!triggerRef.current?.contains(target) && !panelRef.current?.contains(target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open]);

  const badge = <LeadStatus status={status} isSmall={isSmall} />;
  const dateLine =
    status === "follow_up" && lead.followUpDate ? (
      <span className={`whitespace-nowrap text-fg-muted ${isSmall ? "text-[10px]" : "text-xs"}`}>
        {formatFollowUpDate(lead.followUpDate, locale)}
      </span>
    ) : null;

  if (!editable) {
    return (
      <div className="flex flex-col items-start gap-1">
        {badge}
        {dateLine}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("Change status")}
        className="group/status inline-flex items-center gap-0.5 rounded-md transition hover:brightness-95"
      >
        {badge}
        <ChevronDown
          size={isSmall ? 12 : 14}
          className={`text-fg-faint transition-transform group-hover/status:text-fg-muted ${open ? "rotate-180" : ""}`}
        />
      </button>
      {dateLine}
      {open &&
        createPortal(
          <div
            ref={panelRef}
            role="menu"
            className="fixed z-[9999] overflow-hidden rounded-xl border border-line bg-surface shadow-lg"
            style={{
              top: pos?.top ?? -9999,
              left: pos?.left ?? -9999,
              visibility: pos ? "visible" : "hidden",
            }}
          >
            <SetterStatusOptions
              lead={lead}
              onPick={async (next, date) => {
                setOpen(false);
                await apply(lead, next, date);
              }}
            />
          </div>,
          document.body,
        )}
    </div>
  );
}
