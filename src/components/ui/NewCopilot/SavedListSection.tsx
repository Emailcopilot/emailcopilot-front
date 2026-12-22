"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown, Search } from "lucide-react";
import { useTour, type TourPrepareAction } from "@/components/tour";
import { useI18n } from "@/lib/i18n";

type SavedListSectionProps = {
  /** English title, translated here (e.g. "Saved templates"). */
  title: string;
  count: number;
  /** Name of the currently selected item, shown in the header. */
  selectedLabel?: string | null;
  /** Id of the currently selected item. When it changes to a new item while the panel is open, the panel collapses. */
  selectedId?: string | number | null;
  search: string;
  onSearchChange: (value: string) => void;
  /** English placeholder, translated here. */
  searchPlaceholder: string;
  /** True when a search is active and nothing matches. */
  noMatches: boolean;
  /** Tour prepare action that expands this panel while the guided tour is on its stop (never outside the tour). */
  openOnPrepare?: TourPrepareAction;
  /** Optional button next to the search field (e.g. "New template"). */
  action?: ReactNode;
  children: ReactNode;
};

/**
 * Collapsible block for the saved items list in the copilot wizard
 * (target audiences in step 3, templates in step 4). Collapsed by default so
 * "Save & Continue" stays in view; when open it shows a search field above
 * the list.
 */
export default function SavedListSection({
  title,
  count,
  selectedLabel,
  selectedId,
  search,
  onSearchChange,
  searchPlaceholder,
  noMatches,
  openOnPrepare,
  action,
  children,
}: SavedListSectionProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [openedByTour, setOpenedByTour] = useState(false);
  const { prepareAction } = useTour();
  const headerRef = useRef<HTMLButtonElement>(null);
  const prevSelectedId = useRef(selectedId);

  // Collapse after the user picks an item, and bring the header back into view
  // (on phones the list is long, so they would otherwise be left far down).
  useEffect(() => {
    const prev = prevSelectedId.current;
    prevSelectedId.current = selectedId;
    if (!open || openedByTour) return;
    if (selectedId == null || selectedId === prev) return;
    setOpen(false);
    requestAnimationFrame(() =>
      headerRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }),
    );
  }, [selectedId, open, openedByTour]);

  useEffect(() => {
    if (!openOnPrepare) return;
    if (prepareAction === openOnPrepare) {
      setOpen(true);
      setOpenedByTour(true);
    } else if (openedByTour) {
      setOpen(false);
      setOpenedByTour(false);
    }
  }, [openOnPrepare, prepareAction, openedByTour]);

  return (
    <div className="pt-8 pb-4">
      <button
        ref={headerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-line bg-surface hover:bg-subtle transition-colors text-left"
      >
        <span className="flex flex-wrap sm:flex-nowrap items-center gap-x-2 gap-y-1 min-w-0">
          <span className="text-sm font-semibold text-fg shrink-0">
            {t(title)}
          </span>
          <span className="text-xs font-medium text-fg-muted bg-muted rounded-md px-2 py-0.5 shrink-0">
            {count}
          </span>
          {selectedLabel && (
            <span className="text-xs text-fg-muted truncate basis-full sm:basis-auto">
              <span className="hidden sm:inline">· </span>
              {t("Selected:")}{" "}
              <span className="font-medium text-fg-2">{selectedLabel}</span>
            </span>
          )}
        </span>
        <ChevronDown
          size={18}
          className={`shrink-0 text-fg-subtle transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="mt-4">
          {count > 0 && (
            <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle"
              />
              <input
                autoFocus={!openedByTour}
                className="w-full rounded-lg border border-line bg-surface py-2 pl-9 pr-3 text-sm outline-none focus:border-line-strong focus:ring-2 focus:ring-line-subtle"
                placeholder={t(searchPlaceholder)}
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
              />
            </div>
              {action}
            </div>
          )}
          {noMatches ? (
            <div className="text-sm text-fg-muted bg-subtle border border-line-subtle rounded-lg p-6 text-center">
              {t('No matches for "{query}"', { query: search.trim() })}
            </div>
          ) : (
            children
          )}
        </div>
      )}
    </div>
  );
}
