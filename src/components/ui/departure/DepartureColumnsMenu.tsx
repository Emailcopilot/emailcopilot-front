"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Columns3, Lock } from "lucide-react";
import { useI18n } from "@/lib/i18n";

/** Departure table columns the user can show or hide. */
export const DEPARTURE_COLUMNS = [
  { key: "company", label: "Company" },
  { key: "address", label: "Address" },
  { key: "website", label: "Website" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "audience", label: "Target Audience" },
  { key: "sentAt", label: "Sent at" },
  { key: "template", label: "Template" },
] as const;

export type DepartureColumn = (typeof DEPARTURE_COLUMNS)[number]["key"];

/** Columns that are always shown (not in the toggle list). */
const LOCKED_COLUMNS = ["Copilot", "Status", "Actions"] as const;

const STORAGE_KEY = "emailcopilot.departure.hiddenColumns";
const KEYS = DEPARTURE_COLUMNS.map((c) => c.key) as string[];

function readHidden(): DepartureColumn[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? (parsed.filter((k) => KEYS.includes(k)) as DepartureColumn[])
      : [];
  } catch {
    return [];
  }
}

/**
 * Which Departure columns are hidden, remembered per browser.
 * All columns are visible until the user hides some.
 */
export function useDepartureColumns() {
  const [hidden, setHidden] = useState<DepartureColumn[]>([]);

  useEffect(() => {
    setHidden(readHidden());
  }, []);

  const save = useCallback((next: DepartureColumn[]) => {
    setHidden(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // storage unavailable: the choice lasts until reload
    }
  }, []);

  const isVisible = useCallback(
    (key: DepartureColumn) => !hidden.includes(key),
    [hidden],
  );

  const toggle = useCallback(
    (key: DepartureColumn) =>
      save(
        hidden.includes(key)
          ? hidden.filter((k) => k !== key)
          : [...hidden, key],
      ),
    [hidden, save],
  );

  const reset = useCallback(() => save([]), [save]);

  return { hidden, isVisible, toggle, reset };
}

/** "Columns" button + dropdown with a checkbox per column. */
export default function DepartureColumnsMenu({
  hidden,
  onToggle,
  onReset,
}: {
  hidden: DepartureColumn[];
  onToggle: (key: DepartureColumn) => void;
  onReset: () => void;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const hiddenCount = hidden.length;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="true"
        className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium text-fg-2 hover:bg-subtle transition-colors"
      >
        <Columns3 size={14} className="text-fg-subtle" />
        {t("Columns")}
        {hiddenCount > 0 && (
          <span className="rounded-full bg-primary/10 px-1.5 text-[11px] font-semibold leading-4 text-primary">
            {hiddenCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-60 mt-1.5 w-60 rounded-lg border border-line-subtle bg-surface p-2 shadow-lg">
          <p className="px-2 pt-1 pb-2 text-xs text-fg-muted">
            {t("Show columns")}
          </p>
          <ul>
            {LOCKED_COLUMNS.map((label) => (
              <li
                key={label}
                className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-fg-subtle"
                title={t("Always shown")}
              >
                <Lock size={14} className="shrink-0" />
                {label === "Copilot" ? label : t(label)}
              </li>
            ))}
            {DEPARTURE_COLUMNS.map(({ key, label }) => {
              const checked = !hidden.includes(key);
              return (
                <li key={key}>
                  <button
                    type="button"
                    role="menuitemcheckbox"
                    aria-checked={checked}
                    onClick={() => onToggle(key)}
                    className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm text-fg hover:bg-subtle transition-colors"
                  >
                    <span
                      className={`flex size-3.5 shrink-0 items-center justify-center rounded-[4px] border ${
                        checked
                          ? "border-primary bg-primary text-white"
                          : "border-line-strong bg-surface"
                      }`}
                    >
                      {checked && <Check size={10} strokeWidth={3} />}
                    </span>
                    {t(label)}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-1 border-t border-line pt-1">
            <button
              type="button"
              onClick={onReset}
              disabled={hiddenCount === 0}
              className="w-full rounded-md px-2 py-1.5 text-left text-sm text-primary hover:bg-subtle transition-colors disabled:text-fg-subtle disabled:hover:bg-transparent"
            >
              {t("Reset to default")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
