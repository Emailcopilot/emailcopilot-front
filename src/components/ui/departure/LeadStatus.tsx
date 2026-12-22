"use client";
import { AlertCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { LEAD_STATUS_LABELS } from "@/lib/lead-statuses";

const FOLLOW_UP = { bg: "var(--chip-followup-bg)", text: "var(--chip-followup-fg)" };
const MEETING = { bg: "var(--chip-meeting-bg)", text: "var(--chip-meeting-fg)" };
const CLOSED = { bg: "var(--chip-closed-bg)", text: "var(--chip-closed-fg)" };

const STATUS_STYLES: Record<string, { bg: string; text: string }> = {
  new: { bg: "var(--chip-info-bg)", text: "var(--chip-info-fg)" },
  sent: { bg: "var(--chip-success-bg)", text: "var(--chip-success-fg)" },
  failed: { bg: "var(--chip-error-bg)", text: "var(--chip-error-fg)" },
  suppressed: { bg: "var(--chip-warning-bg)", text: "var(--chip-warning-fg)" },
  skipped: { bg: "var(--chip-info-bg)", text: "var(--chip-neutral-fg)" },
  // Setter statuses: colour per family (Deborah's design, Freedcamp Task 7).
  follow_up: FOLLOW_UP,
  meeting_booked: MEETING,
  no_show: MEETING,
  not_interested: CLOSED,
  not_a_fit: CLOSED,
  wrong_contact: CLOSED,
  unreachable: CLOSED,
};

const DEFAULT_STYLE = { bg: "var(--chip-neutral-bg)", text: "var(--chip-neutral-fg)" };

/** Shown instead of the raw status where the wording differs. */
const STATUS_LABELS: Record<string, string> = {
  ...LEAD_STATUS_LABELS,
  suppressed: "Excluded",
};

function LeadStatus({
  status,
  isSmall,
}: {
  status: string;
  isSmall?: boolean;
}) {
  const { t } = useI18n();
  // Bounced emails count as Failed (same as in the CSV/PDF export).
  const shown = status === "bounced" ? "failed" : status;
  const style = STATUS_STYLES[shown] ?? DEFAULT_STYLE;
  const isFailed = shown === "failed";

  return (
    <div
      className={`inline-flex w-fit items-center justify-center gap-1 whitespace-nowrap rounded-md ${
        isFailed ? "font-semibold ring-1 ring-red-300" : "font-medium"
      } ${isSmall ? "px-2 py-1 text-[10px]" : "px-3 py-2 text-[12px]"}`}
      style={{ backgroundColor: style.bg, color: style.text }}
    >
      {isFailed && <AlertCircle size={isSmall ? 10 : 12} className="shrink-0" />}
      <span className="line-clamp-1">
        {STATUS_LABELS[shown] ? t(STATUS_LABELS[shown]) : shown || t("Sent")}
      </span>
    </div>
  );
}

export default LeadStatus;
