"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { isAxiosError } from "axios";
import { leadsApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";

type ExportFormat = "csv" | "pdf";

/** YYYY-MM-DD in the user's local time. */
function isoDay(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function quickRange(kind: "7d" | "month" | "all"): { from: string; to: string } {
  const today = new Date();
  if (kind === "all") return { from: "", to: "" };
  if (kind === "month") {
    return {
      from: isoDay(new Date(today.getFullYear(), today.getMonth(), 1)),
      to: isoDay(today),
    };
  }
  const start = new Date(today);
  start.setDate(today.getDate() - 6);
  return { from: isoDay(start), to: isoDay(today) };
}

/** Intl locale for showing dates: English uses day/month/year too (en-GB). */
function dateLocale(locale: string): string {
  return locale === "en" ? "en-GB" : locale;
}

/** "dd/mm/yyyy"-style placeholder in the order the locale writes dates. */
function datePattern(locale: string): string {
  const parts = new Intl.DateTimeFormat(dateLocale(locale), {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(new Date(2000, 0, 31));
  const names: Record<string, string> = { day: "dd", month: "mm", year: "yyyy" };
  return parts.map((p) => names[p.type] ?? p.value).join("");
}

/**
 * Date field that shows the value in the app language's format (dd/mm/yyyy
 * etc.). The browser's own date input follows the browser/OS language instead,
 * so it is kept invisible on top and only used to open the native picker.
 */
function DateField({
  value,
  onChange,
  min,
  max,
  locale,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  locale: string;
  className: string;
}) {
  const shown = value
    ? new Intl.DateTimeFormat(dateLocale(locale), {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).format(new Date(`${value}T00:00:00`))
    : "";
  return (
    <div className={`relative mt-1 ${className}`}>
      <span className={shown ? "text-fg" : "text-fg-subtle"}>
        {shown || datePattern(locale)}
      </span>
      <input
        type="date"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(e.target.value)}
        onClick={(e) => {
          try {
            e.currentTarget.showPicker?.();
          } catch {
            /* older browsers: the input still opens on its own */
          }
        }}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </div>
  );
}

/** Reads the error message out of a blob error response, if there is one. */
async function errorMessage(error: unknown): Promise<string | null> {
  if (!isAxiosError(error)) return null;
  const data = error.response?.data;
  try {
    const text = data instanceof Blob ? await data.text() : JSON.stringify(data);
    const json = JSON.parse(text);
    const details = json?.details && Object.values(json.details)[0];
    return (typeof details === "string" && details) || json?.error || null;
  } catch {
    return null;
  }
}

/**
 * "Export" button for the Departure page: pick a date range (optional) and
 * CSV or PDF, then download GET /leads/export.
 */
export default function ExportLeadsMenu() {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [format, setFormat] = useState<ExportFormat>("csv");
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const invalidRange = !!from && !!to && to < from;

  const handleExport = async () => {
    if (busy || invalidRange) return;
    setBusy(true);
    try {
      const res = await leadsApi.export({
        format,
        ...(from ? { from } : {}),
        ...(to ? { to } : {}),
      });
      const blob =
        res.data instanceof Blob
          ? res.data
          : new Blob([res.data], {
              type: format === "pdf" ? "application/pdf" : "text/csv",
            });
      const range = from || to ? `${from || "start"}_${to || isoDay(new Date())}` : "all";
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `departure-${range}.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setOpen(false);
      toast.success(t("Export downloaded."));
    } catch (error) {
      const message = await errorMessage(error);
      toast.error(message || t("Export failed. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-line bg-surface px-2.5 py-2 text-sm text-fg outline-none focus:border-line-strong focus:ring-2 focus:ring-line-subtle";

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium text-fg-2 hover:bg-subtle transition-colors"
      >
        <Download size={14} className="text-fg-subtle" />
        {t("Export")}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-60 mt-1.5 w-72 rounded-lg border border-line-subtle bg-surface p-4 shadow-lg">
          <p className="text-sm font-semibold text-fg">{t("Export leads")}</p>
          <p className="mt-0.5 text-xs text-fg-muted">
            {t("All leads of all copilots, optionally within a date range.")}
          </p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {(
              [
                ["all", "All time"],
                ["7d", "Last 7 days"],
                ["month", "This month"],
              ] as const
            ).map(([kind, label]) => {
              const range = quickRange(kind);
              const active = range.from === from && range.to === to;
              return (
                <button
                  key={kind}
                  type="button"
                  onClick={() => {
                    setFrom(range.from);
                    setTo(range.to);
                  }}
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "border-primary text-primary bg-primary/5"
                      : "border-line text-fg-2 hover:bg-subtle"
                  }`}
                >
                  {t(label)}
                </button>
              );
            })}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <label className="text-xs text-fg-muted">
              {t("From")}
              <DateField
                value={from}
                max={to || undefined}
                onChange={setFrom}
                locale={locale}
                className={inputClass}
              />
            </label>
            <label className="text-xs text-fg-muted">
              {t("To")}
              <DateField
                value={to}
                min={from || undefined}
                onChange={setTo}
                locale={locale}
                className={inputClass}
              />
            </label>
          </div>
          {invalidRange && (
            <p className="mt-1.5 text-xs text-error">
              {t("The end date must be on or after the start date.")}
            </p>
          )}

          <div className="mt-3">
            <p className="text-xs text-fg-muted">{t("Format")}</p>
            <div className="mt-1 grid grid-cols-2 gap-1 rounded-lg border border-line p-1">
              {(["csv", "pdf"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={format === f}
                  onClick={() => setFormat(f)}
                  className={`rounded-md py-1.5 text-xs font-semibold uppercase transition-colors ${
                    format === f
                      ? "bg-primary/10 text-primary"
                      : "text-fg-muted hover:bg-subtle"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleExport}
            disabled={busy || invalidRange}
            className="btn-cta mt-4 flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60"
          >
            {busy ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Download size={14} />
            )}
            {busy ? t("Exporting…") : t("Download")}
          </button>
        </div>
      )}
    </div>
  );
}
