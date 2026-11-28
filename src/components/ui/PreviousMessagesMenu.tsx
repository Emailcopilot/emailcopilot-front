"use client";

import { useId, useMemo, useState } from "react";
import { ChevronDown, History } from "lucide-react";
import type { Template } from "@/lib/types/templates";
import { useI18n } from "@/lib/i18n";

/** Plain-text preview of an HTML (or plain) email body. */
function preview(body: string) {
  return body
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/p>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

interface PreviousMessagesMenuProps {
  templates: Template[];
  onSelect: (template: Template) => void;
}

/**
 * "Previous messages" dropdown next to the email body, the counterpart of
 * "Previous subject lines": lists the bodies of the user's saved templates
 * (newest first, duplicates removed) and drops the chosen one into the editor.
 * The list opens full width under the label row, so the parent needs `relative`.
 */
export default function PreviousMessagesMenu({ templates, onSelect }: PreviousMessagesMenuProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const listId = useId();

  const messages = useMemo(() => {
    const seen = new Set<string>();
    return [...templates]
      .filter((tpl) => tpl.body && preview(tpl.body))
      .sort((a, b) => new Date(b.updatedAt ?? b.createdAt ?? 0).getTime() - new Date(a.updatedAt ?? a.createdAt ?? 0).getTime())
      .filter((tpl) => {
        const key = preview(tpl.body!);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 20);
  }, [templates]);

  if (messages.length === 0) return null;

  return (
    <div
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          setOpen(false);
        }
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-fg-muted hover:text-primary hover:bg-primary-light transition-colors"
      >
        <History size={14} aria-hidden="true" />
        {t("Previous messages")}
        <ChevronDown size={14} aria-hidden="true" className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute left-0 right-0 top-8 z-30 mt-1 rounded-xl border border-line bg-surface shadow-lg overflow-hidden">
          <p className="px-4 py-2 text-xs font-semibold text-fg-muted">{t("Previous messages")}</p>
          <div id={listId} role="listbox" aria-label={t("Previous messages")} className="max-h-72 overflow-y-auto">
            {messages.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                role="option"
                aria-selected={false}
                onClick={() => {
                  onSelect(tpl);
                  setOpen(false);
                }}
                className="block w-full px-4 py-2.5 text-left hover:bg-primary-light transition-colors"
              >
                <span className="block text-xs font-semibold text-fg truncate">{tpl.name}</span>
                <span className="mt-0.5 block text-sm text-fg-2 line-clamp-2">{preview(tpl.body!)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
