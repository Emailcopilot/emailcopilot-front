import type { Lead } from "@/lib/types";

/** Statuses a setter can pick (PATCH /leads/:id/status). */
export const SETTER_STATUSES = [
  "follow_up",
  "unreachable",
  "meeting_booked",
  "no_show",
  "not_interested",
  "not_a_fit",
  "wrong_contact",
] as const;

export type SetterStatus = (typeof SETTER_STATUSES)[number];

/** English labels (translated with t()). */
export const LEAD_STATUS_LABELS: Record<string, string> = {
  new: "New",
  sent: "Sent",
  replied: "Replied",
  skipped: "Skipped",
  failed: "Failed",
  bounced: "Failed",
  follow_up: "Follow-up",
  unreachable: "Unreachable",
  meeting_booked: "Meeting booked",
  no_show: "No-show",
  not_interested: "Not interested",
  not_a_fit: "Not a fit",
  wrong_contact: "Wrong contact",
};

export interface LeadStatusFamily {
  key: string;
  label: string;
  /** Who sets these statuses, shown under the family name. */
  hint: string;
  dotClassName: string;
  statuses: string[];
}

/** Status filter on Departure: 4 families in the order of a lead's life. */
export const LEAD_STATUS_FAMILIES: LeadStatusFamily[] = [
  {
    key: "automatic",
    label: "Automatic",
    hint: "Set by the copilot",
    dotClassName: "bg-slate-400",
    statuses: ["new", "sent", "replied", "skipped", "failed"],
  },
  {
    key: "follow_up",
    label: "Follow-up",
    hint: "Set by the setter",
    dotClassName: "bg-violet-500",
    statuses: ["follow_up"],
  },
  {
    key: "meeting",
    label: "Meeting",
    hint: "Set by the setter",
    dotClassName: "bg-emerald-600",
    statuses: ["meeting_booked", "no_show"],
  },
  {
    key: "closed",
    label: "Closed",
    hint: "Set by the setter",
    dotClassName: "bg-rose-600",
    statuses: ["not_interested", "not_a_fit", "wrong_contact", "unreachable"],
  },
];

/** Filter value for excluded leads (sent as ?excluded=true, not as a status). */
export const EXCLUDED_FILTER = "excluded";

export const ALL_FILTER_VALUES = [
  ...LEAD_STATUS_FAMILIES.flatMap((f) => f.statuses),
  EXCLUDED_FILTER,
];

export function isSetterStatus(value: string | null | undefined): value is SetterStatus {
  return !!value && (SETTER_STATUSES as readonly string[]).includes(value);
}

/** The copilot's own status, without the setter override. */
export function copilotStatusOf(lead: Lead): string {
  return lead.copilotStatus || (isSetterStatus(lead.status) ? "sent" : lead.status) || "sent";
}

/** The status to show: the setter status when one is set, otherwise the copilot status. */
export function shownStatusOf(lead: Lead): string {
  return lead.setterStatus || lead.status || "sent";
}

/** A setter can only set a status once the copilot has sent the email. */
export function canSetStatus(lead: Lead): boolean {
  const s = copilotStatusOf(lead);
  return s === "sent" || s === "replied";
}

/** "2026-12-30" → "30 Dec" in the app language. */
export function formatFollowUpDate(date: string, locale?: string): string {
  const d = new Date(`${date.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString(locale || undefined, { day: "numeric", month: "short" });
}
