import React, { useEffect, useRef, useState } from "react";
import { getCopilotStatusAppearance } from "@/lib/copilot-status-appearance";
import { useI18n } from "@/lib/i18n";
import {
  Search,
  ChevronDown,
  Tag,
  Plus,
  List,
  LayoutGrid,
  Check,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Status filter options                                               */
/* ------------------------------------------------------------------ */

export interface StatusOption {
  value: string;
  label: string;
  dotClassName: string; // tailwind bg-* class for the dot
}

export const DEFAULT_STATUS_OPTIONS: StatusOption[] = [
  { value: "all", label: "All status", dotClassName: "bg-blue-500" },
  { value: "active", label: "Scheduled", dotClassName: getCopilotStatusAppearance("active").dotClassName },
  { value: "draft", label: "Draft", dotClassName: getCopilotStatusAppearance("draft").dotClassName },
  { value: "running", label: "In Flight", dotClassName: getCopilotStatusAppearance("running").dotClassName },
  { value: "paused", label: "Paused", dotClassName: getCopilotStatusAppearance("paused").dotClassName },
  { value: "archived", label: "Archived", dotClassName: getCopilotStatusAppearance("archived").dotClassName },
  { value: "completed", label: "Completed", dotClassName: getCopilotStatusAppearance("completed").dotClassName },
];

/* ------------------------------------------------------------------ */
/* Tag filter options                                                  */
/* ------------------------------------------------------------------ */

export interface TagOption {
  value: string;
  label: string;
  iconClassName?: string; // tailwind text-* class for the tag icon
}

export const DEFAULT_TAG_OPTIONS: TagOption[] = [
  { value: "all", label: "All Tags", iconClassName: "text-blue-500" },
  { value: "aviation", label: "Aviation", iconClassName: "text-teal-400" },
  {
    value: "healthcare",
    label: "Healthcare",
    iconClassName: "text-emerald-400",
  },
  { value: "dental", label: "Dental", iconClassName: "text-fg-faint" },
  {
    value: "chiropractors",
    label: "Chiropractors",
    iconClassName: "text-fg-subtle",
  },
  {
    value: "orthodontics",
    label: "Orthodontics",
    iconClassName: "text-blue-400",
  },
];

export type ViewMode = "list" | "grid";

/* ------------------------------------------------------------------ */
/* Generic outside-click hook                                          */
/* ------------------------------------------------------------------ */

function useClickOutside(onOutside: () => void) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onOutside();
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onOutside]);

  return ref;
}

/* ------------------------------------------------------------------ */
/* Status dropdown                                                     */
/* ------------------------------------------------------------------ */

interface StatusDropdownProps {
  value: string;
  onChange: (value: string) => void;
  options?: StatusOption[];
}

export function StatusDropdown({
  value,
  onChange,
  options = DEFAULT_STATUS_OPTIONS,
}: StatusDropdownProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useClickOutside(() => setOpen(false));
  const selected = options.find((o) => o.value === value) ?? options[0];

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium text-fg-2 hover:bg-subtle transition-colors"
      >
        {t(selected.label)}
        <ChevronDown
          size={14}
          className={`text-fg-subtle transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-60 mt-1.5 w-44 rounded-lg border border-line-subtle bg-surface py-1.5 shadow-lg">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] font-medium transition-colors ${
                  isSelected
                    ? "bg-blue-50 text-blue-600"
                    : "text-fg-2 hover:bg-subtle"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${opt.dotClassName}`}
                />
                {t(opt.label)}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tags dropdown                                                       */
/* ------------------------------------------------------------------ */

interface TagsDropdownProps {
  value: string;
  onChange: (value: string) => void;
  options?: TagOption[];
  onAddCustomTag?: () => void;
}

function TagsDropdown({
  value,
  onChange,
  options = DEFAULT_TAG_OPTIONS,
  onAddCustomTag,
}: TagsDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useClickOutside(() => setOpen(false));
  const selected = options.find((o) => o.value === value) ?? options[0];

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium text-fg-2 hover:bg-subtle transition-colors"
      >
        {selected.label}
        <ChevronDown
          size={14}
          className={`text-fg-subtle transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-60 mt-1.5 w-48 rounded-lg border border-line-subtle bg-surface py-1.5 shadow-lg">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] font-medium transition-colors ${
                  isSelected
                    ? "bg-blue-50 text-blue-600"
                    : "text-fg-2 hover:bg-subtle"
                }`}
              >
                <Tag
                  size={14}
                  className={opt.iconClassName ?? "text-fg-subtle"}
                />
                {opt.label}
              </button>
            );
          })}
          {onAddCustomTag && (
            <>
              <div className="my-1 border-t border-line-subtle" />
              <button
                type="button"
                onClick={() => {
                  onAddCustomTag();
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] font-medium text-fg-2 hover:bg-subtle transition-colors"
              >
                <Plus size={14} className="text-fg-subtle" />
                Custom Tag...
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* View mode toggle                                                    */
/* ------------------------------------------------------------------ */

interface ViewModeToggleProps {
  value: ViewMode;
  onChange: (mode: ViewMode) => void;
}

function ViewModeToggle({ value, onChange }: ViewModeToggleProps) {
  return (
    <div className="hidden md:flex items-center gap-1 rounded-lg border border-line bg-surface p-1">
      <button
        type="button"
        onClick={() => onChange("list")}
        aria-label="List view"
        aria-pressed={value === "list"}
        className={`rounded-md p-1.5 transition-colors ${
          value === "list"
            ? "bg-muted text-fg-2"
            : "text-fg-subtle hover:text-fg-soft"
        }`}
      >
        <List size={16} />
      </button>
      <button
        type="button"
        onClick={() => onChange("grid")}
        aria-label="Grid view"
        aria-pressed={value === "grid"}
        className={`rounded-md p-1.5 transition-colors ${
          value === "grid"
            ? "bg-muted text-fg-2"
            : "text-fg-subtle hover:text-fg-soft"
        }`}
      >
        <LayoutGrid size={16} />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main toolbar                                                        */
/* ------------------------------------------------------------------ */

export interface CopilotToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  status?: string;
  onStatusChange?: (value: string) => void;
  statusOptions?: StatusOption[];
  /** Replaces the single-select status dropdown (e.g. Departure's multi-select filter). */
  statusControl?: React.ReactNode;
  // tag: string;
  // onTagChange: (value: string) => void;
  // tagOptions?: TagOption[];
  // onAddCustomTag?: () => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  searchPlaceholder?: string;
  className?: string;
  /** Extra controls shown before the list/cards toggle (e.g. Export). */
  actions?: React.ReactNode;
}

function CopilotToolbar({
  search,
  onSearchChange,
  status,
  onStatusChange,
  statusOptions,
  statusControl,
  // tag,
  // onTagChange,
  // tagOptions,
  // onAddCustomTag,
  viewMode,
  onViewModeChange,
  searchPlaceholder = "Search copilots...",
  className = "",
  actions,
}: CopilotToolbarProps) {
  const { t } = useI18n();
  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      <div className="relative min-w-48 flex-1">
        <Search
          size={14}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle"
        />
        <input
          className="w-full rounded-lg border border-line bg-surface py-2 pl-9 pr-3 text-sm outline-none focus:border-line-strong focus:ring-2 focus:ring-line-subtle"
          placeholder={t(searchPlaceholder)}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      {statusControl ?? (
        <StatusDropdown
          value={status ?? "all"}
          onChange={onStatusChange ?? (() => {})}
          options={statusOptions}
        />
      )}
      {/* <TagsDropdown
        value={tag}
        onChange={onTagChange}
        options={tagOptions}
        onAddCustomTag={onAddCustomTag}
      /> */}
      {actions}
      <ViewModeToggle value={viewMode} onChange={onViewModeChange} />
    </div>
  );
}

export default CopilotToolbar;
