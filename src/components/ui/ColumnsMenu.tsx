"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Columns3, Lock } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export interface ColumnOption<K extends string = string> {
  key: K;
  label: string;
}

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

/** Copilots table columns the user can show or hide. */
export const COPILOT_COLUMNS = [
  { key: "workflow", label: "Workflow status" },
  { key: "sent", label: "Sent" },
] as const;

export type CopilotColumn = (typeof COPILOT_COLUMNS)[number]["key"];

function readHidden<K extends string>(storageKey: string, keys: readonly K[]): K[] {
  try {
    const raw = localStorage.getItem(storageKey);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? (parsed.filter((k) => keys.includes(k)) as K[])
      : [];
  } catch {
    return [];
  }
}

/**
 * Which table columns are hidden, remembered per browser under `storageKey`.
 * All columns are visible until the user hides some.
 */
export function useHiddenColumns<K extends string>(
  storageKey: string,
  columns: readonly ColumnOption<K>[],
) {
  const [hidden, setHidden] = useState<K[]>([]);

  useEffect(() => {
    setHidden(readHidden(storageKey, columns.map((c) => c.key)));
    // columns are module constants
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  const save = useCallback(
    (next: K[]) => {
      setHidden(next);
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // storage unavailable: the choice lasts until reload
      }
    },
    [storageKey],
  );

  const isVisible = useCallback((key: K) => !hidden.includes(key), [hidden]);

  const toggle = useCallback(
    (key: K) =>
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

/** Departure: which columns are hidden (Copilot, Status, Actions always shown). */
export function useDepartureColumns() {
  return useHiddenColumns(
    "emailcopilot.departure.hiddenColumns",
    DEPARTURE_COLUMNS,
  );
}

/** Copilots: which columns are hidden (Copilots, Status, Actions always shown). */
export function useCopilotColumns() {
  return useHiddenColumns("emailcopilot.copilots.hiddenColumns", COPILOT_COLUMNS);
}

/**
 * "Columns" button + dropdown with a checkbox per column. `locked` columns
 * are listed greyed out with a lock (always shown).
 */
export default function ColumnsMenu<K extends string>({
  columns,
  locked,
  hidden,
  onToggle,
  onReset,
}: {
  columns: readonly ColumnOption<K>[];
  locked: readonly string[];
  hidden: K[];
  onToggle: (key: K) => void;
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
            {locked.map((label) => (
              <li
                key={label}
                className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-fg-subtle"
                title={t("Always shown")}
              >
                <Lock size={14} className="shrink-0" />
                {t(label)}
              </li>
            ))}
            {columns.map(({ key, label }) => {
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
