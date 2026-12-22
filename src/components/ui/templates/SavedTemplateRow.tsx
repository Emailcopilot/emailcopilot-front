"use client";

import { Check, Mail } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { VARIABLE_GROUPS } from "./VariableGroups";

const LABELS = Object.fromEntries(
  VARIABLE_GROUPS.flatMap((g) => g.variables).map((v) => [v.name.toLowerCase(), v.label]),
);

/** One saved template per row: name, subject (variables as labels) and a Selected badge. */
export default function SavedTemplateRow({
  name,
  subject,
  selected,
  onSelect,
}: {
  name: string;
  subject: string;
  selected: boolean;
  onSelect: () => void;
}) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${
        selected ? "border-primary bg-primary/5" : "border-line bg-surface hover:border-primary/50"
      }`}
    >
      <span className="shrink-0 rounded-lg bg-primary-light p-2 text-primary">
        <Mail className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-fg">{name}</span>
        <span className="block truncate text-xs text-fg-muted">
          {subject.split(/(\{\{\s*\w+\s*\}\})/).map((part, i) => {
            const label = LABELS[part.replace(/\s/g, "").toLowerCase()];
            return label ? (
              <span key={i} className="rounded bg-primary/10 px-1.5 py-0.5 font-medium text-primary">
                {t(label)}
              </span>
            ) : (
              part
            );
          })}
        </span>
      </span>
      {selected && (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-primary px-2 py-1 text-[11px] font-medium text-white">
          <Check size={12} />
          {t("Selected")}
        </span>
      )}
    </button>
  );
}
