"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import {
  EXCLUDED_FILTER,
  LEAD_STATUS_FAMILIES,
  LEAD_STATUS_LABELS,
} from "@/lib/lead-statuses";

function Checkbox({
  checked,
  indeterminate = false,
}: {
  checked: boolean;
  indeterminate?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <input
      ref={ref}
      type="checkbox"
      readOnly
      tabIndex={-1}
      checked={checked}
      className="pointer-events-none h-3.5 w-3.5 shrink-0 accent-blue-600"
    />
  );
}

/**
 * Departure status filter: tick a whole family or single statuses
 * (nothing ticked = all leads). "Excluded" is a flag, not a status.
 */
export default function LeadStatusFilter({
  value,
  onChange,
}: {
  value: string[];
  onChange: (value: string[]) => void;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = new Set(value);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const toggle = (items: string[], on: boolean) => {
    const next = new Set(selected);
    items.forEach((s) => (on ? next.add(s) : next.delete(s)));
    onChange([...next]);
  };

  const statuses = value.filter((v) => v !== EXCLUDED_FILTER);
  const family = LEAD_STATUS_FAMILIES.find(
    (f) =>
      f.statuses.length > 1 &&
      f.statuses.length === statuses.length &&
      f.statuses.every((s) => selected.has(s)),
  );
  let label: string;
  if (value.length === 0) label = t("All status");
  else if (value.length === 1)
    label =
      value[0] === EXCLUDED_FILTER ? t("Excluded") : t(LEAD_STATUS_LABELS[value[0]] ?? value[0]);
  else if (family && !selected.has(EXCLUDED_FILTER)) label = t(family.label);
  else label = t("{count} statuses", { count: value.length });

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`flex items-center gap-2 rounded-lg border bg-surface px-3 py-2 text-sm font-medium transition-colors hover:bg-subtle ${
          value.length ? "border-blue-300 text-blue-600" : "border-line text-fg-2"
        }`}
      >
        {label}
        <ChevronDown
          size={14}
          className={`text-fg-subtle transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-60 mt-1.5 w-60 rounded-lg border border-line-subtle bg-surface py-1.5 shadow-lg">
          <div className="max-h-[60vh] overflow-y-auto">
            {LEAD_STATUS_FAMILIES.map((f) => {
              const count = f.statuses.filter((s) => selected.has(s)).length;
              const all = count === f.statuses.length;
              return (
                <div key={f.key} className="py-0.5">
                  <button
                    type="button"
                    onClick={() => toggle(f.statuses, !all)}
                    className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] font-semibold text-fg hover:bg-subtle"
                  >
                    <Checkbox checked={all} indeterminate={count > 0 && !all} />
                    <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${f.dotClassName}`} />
                    {t(f.label)}
                  </button>
                  {f.statuses.length > 1 &&
                    f.statuses.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggle([s], !selected.has(s))}
                        className="flex w-full items-center gap-2 py-1.5 pl-8 pr-3 text-left text-[13px] font-medium text-fg-2 hover:bg-subtle"
                      >
                        <Checkbox checked={selected.has(s)} />
                        {t(LEAD_STATUS_LABELS[s])}
                      </button>
                    ))}
                </div>
              );
            })}
            <div className="my-1 border-t border-line-subtle" />
            <button
              type="button"
              onClick={() => toggle([EXCLUDED_FILTER], !selected.has(EXCLUDED_FILTER))}
              className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] font-semibold text-fg hover:bg-subtle"
            >
              <Checkbox checked={selected.has(EXCLUDED_FILTER)} />
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
              {t("Excluded")}
            </button>
          </div>
          <div className="mt-1 flex items-center justify-between border-t border-line-subtle px-3 pt-2 text-xs text-fg-muted">
            <span>{t("Nothing ticked = all leads")}</span>
            {value.length > 0 && (
              <button
                type="button"
                onClick={() => onChange([])}
                className="font-medium text-blue-600 hover:text-blue-700"
              >
                {t("Clear")}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
