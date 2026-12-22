"use client";

import { ChevronRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";

/** Template variables in two groups (Deborah's design, Freedcamp Task 2). */
export const VARIABLE_GROUPS = [
  {
    key: "recipient",
    label: "Recipient",
    variables: [
      { name: "{{companyName}}", label: "Company name" },
      { name: "{{email}}", label: "Email address" },
      { name: "{{website}}", label: "Website" },
      { name: "{{phone}}", label: "Phone number" },
    ],
  },
  {
    key: "sender",
    label: "You (sender)",
    variables: [{ name: "{{senderName}}", label: "Your name" }],
  },
];

export default function VariableGroups({ onSelect }: { onSelect: (name: string) => void }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-5">
      {VARIABLE_GROUPS.map((group) => (
        <div key={group.key} className="flex flex-col gap-2">
          <div className="text-xs font-semibold text-primary">{t(group.label)}</div>
          {group.variables.map((variable) => (
            <button
              type="button"
              key={variable.name}
              onClick={() => onSelect(variable.name)}
              className="group flex items-center justify-between rounded-xl border border-line-subtle bg-surface p-3 text-left transition-all hover:border-primary/50 hover:bg-primary/5"
            >
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-fg">{t(variable.label)}</div>
                <div className="mt-0.5 text-xs text-fg-muted">{variable.name}</div>
              </div>
              <ChevronRight className="h-4 w-4 text-fg-faint group-hover:text-fg-subtle" />
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
