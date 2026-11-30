"use client";
import { Trash2, Pen } from "lucide-react";
import { formatAllDayAvailability } from "@/lib/sending-schedule";
import { useI18n } from "@/lib/i18n";
// ─── Types matching backend schema ────────────────────────────────────────────

export interface Schedule {
  id?: number;
  name: string;
  sendLimit: number | null;
  sendLimitActive: boolean;
  activeDays: number[]; // 1=Mon … 7=Sun
  sendingHours: { start: string; end: string };
  sendingHoursActive: boolean;
  timezone: string;
  createdAt?: string;
  updatedAt?: string;
}

interface FlightScheduleCardProps {
  schedules: Schedule;
  showEditAndDeleteButton?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const DAY_LABELS: Record<number, string> = {
  1: "Mon",
  2: "Tue",
  3: "Wed",
  4: "Thu",
  5: "Fri",
  6: "Sat",
  7: "Sun",
};

function formatActiveDays(days: number[], t: (text: string) => string): string {
  const sorted = [...days].sort();
  if (sorted.length === 7) return t("All days");
  if (sorted.length === 5 && [1, 2, 3, 4, 5].every((d) => sorted.includes(d))) {
    return t("Weekdays");
  }
  return sorted.map((d) => (DAY_LABELS[d] ? t(DAY_LABELS[d]) : d)).join(", ");
}

// ─── Component ────────────────────────────────────────────────────────────────

function FlightScheduleCard({
  schedules,
  showEditAndDeleteButton = false,
  onEdit,
  onDelete,
}: FlightScheduleCardProps) {
  const {
    name,
    sendLimit,
    sendLimitActive,
    sendingHours,
    sendingHoursActive,
    activeDays,
    timezone,
  } = schedules;
  const { t } = useI18n();

  const fields = [
    {
      label: t("Daily send limit"),
      value:
        sendLimitActive && sendLimit != null
          ? t("{n} / day", { n: sendLimit })
          : t("Unlimited"),
    },
    {
      label: t("Sending hours"),
      value: sendingHoursActive
        ? t("From {start} to {end}", {
            start: sendingHours.start,
            end: sendingHours.end,
          })
        : t(formatAllDayAvailability(activeDays)),
    },
    { label: t("Active days"), value: formatActiveDays(activeDays, t) },
    { label: t("Default timezone"), value: timezone },
  ];

  return (
    <div className="w-full  bg-surface  rounded-2xl  p-5">
      <h3 className="text-sm font-semibold text-fg">
        {name || "Flight Schedule"}
      </h3>

      <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4">
        {fields.map((field) => (
          <div key={field.label} className="flex flex-col gap-1">
            <span className="text-xs text-fg-muted">{field.label}</span>
            <span className="text-sm font-medium text-fg truncate">
              {field.value}
            </span>
          </div>
        ))}
      </div>
      {showEditAndDeleteButton && (
        <div className="flex items-center justify-end gap-2 border-t border-line-subtle mt-4 pt-4">
          <button
            onClick={() => {
              onEdit?.();
            }}
            className="w-fit rounded-lg flex gap-2 items-center  bg-success/5 py-1 px-3 text-sm font-medium text-success hover:bg-success/10 transition-colors"
          >
            <Pen size={14} color="#1d8a68" />
            {t("Edit")}
          </button>
          <button
            onClick={() => {
              onDelete?.();
            }}
            className="w-fit rounded-lg flex gap-2 items-center bg-error/5 py-1 px-3 text-sm font-medium text-error hover:bg-error/10 transition-colors"
          >
            <Trash2 size={14} color="#d9485f" />
            {t("Delete")}
          </button>
        </div>
      )}
    </div>
  );
}

export default FlightScheduleCard;
