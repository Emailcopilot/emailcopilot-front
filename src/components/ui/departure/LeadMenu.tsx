"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { Ban, MailCheck, Printer, Trash2, MoreVertical, X, Flag, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { leadsApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { isDemoMutationBlocked } from "@/lib/demo/demo-storage";
import type { Lead } from "@/lib/types";
import { canSetStatus, shownStatusOf } from "@/lib/lead-statuses";
import { SetterStatusOptions, useSetterStatus, type LeadPatch } from "./SetterStatusPicker";

interface LeadMenuProps {
  lead: Lead;
  onDeleted: (id: number) => void;
  onSuppressionChange: (id: number, suppressed: boolean) => void;
  /** Setter status changed via the "Status" item (cards view and mobile hide the table). */
  onStatusUpdated?: (id: number, patch: LeadPatch) => void;
  /** Tour: keep the menu open while the "actions" step is active. */
  forceOpen?: boolean;
  /** Tour: anchor key placed on the open menu panel. */
  dataTour?: string;
}

// "Delete" hides a lead from the overview only (the back-end keeps it, so
// sending logic is unaffected). The hidden ids are remembered in this browser
// so the lead doesn't come back after a refresh.
const HIDDEN_LEADS_KEY = "emailcopilot.hiddenLeadIds";

export function getHiddenLeadIds(): Set<number> {
  try {
    const raw = localStorage.getItem(HIDDEN_LEADS_KEY);
    return new Set(raw ? (JSON.parse(raw) as number[]) : []);
  } catch {
    return new Set();
  }
}

function hideLead(id: number) {
  try {
    const ids = getHiddenLeadIds();
    ids.add(id);
    localStorage.setItem(HIDDEN_LEADS_KEY, JSON.stringify([...ids]));
  } catch {
    // Storage unavailable (e.g. private mode): the lead is still removed from view.
  }
}

function escapeCsvCell(value: string | null | undefined): string {
  const text = value ?? "";
  return `"${text.replace(/"/g, '""')}"`;
}

function exportLeadCsv(lead: Lead) {
  const headers = [
    "Copilot",
    "Company",
    "Email",
    "Phone",
    "Website",
    "Address",
    "Target Audience",
    "Status",
    "Departured At",
  ];
  const row = [
    lead.copilotName,
    lead.companyName,
    lead.email,
    lead.phone,
    lead.website,
    lead.address,
    lead.sourceQuery,
    shownStatusOf(lead),
    lead.sentAt,
  ];
  const csv = [headers, row.map(escapeCsvCell).join(",")].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `lead-${lead.id}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function LeadMenu({
  lead,
  onDeleted,
  onSuppressionChange,
  onStatusUpdated,
  forceOpen = false,
  dataTour,
}: LeadMenuProps) {
  const { t } = useI18n();
  const [internalOpen, setInternalOpen] = useState(false);
  const open = forceOpen || internalOpen;
  const ref = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [positioned, setPositioned] = useState(false);
  const [view, setView] = useState<"actions" | "status">("actions");
  const applyStatus = useSetterStatus((id, patch) => {
    if (patch.suppressed !== undefined) onSuppressionChange(id, patch.suppressed);
    onStatusUpdated?.(id, patch);
  });
  const showStatus = !!onStatusUpdated && canSetStatus(lead);
  const panelWidth = view === "status" ? 224 : 176;

  // Glue the panel to its trigger on open and keep it there while the page
  // scrolls. A hidden trigger (the off-screen mobile/desktop twin) yields a
  // zero rect, so `positioned` stays false and no panel is portalled.
  useEffect(() => {
    if (!open) {
      setPositioned(false);
      setView("actions");
      return;
    }
    const update = () => {
      const rect = ref.current?.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) return;
      setPosition({ top: rect.bottom + 4, left: Math.max(8, rect.right - panelWidth) });
      setPositioned(true);
    };
    update();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [open, panelWidth]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const clickedButton = ref.current?.contains(e.target as Node);
      const clickedMenu = menuRef.current?.contains(e.target as Node);
      if (!clickedButton && !clickedMenu) {
        setInternalOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  function handleToggle() {
    setInternalOpen(!open);
  }

  function blockDemoAction() {
    if (!isDemoMutationBlocked()) return false;
    toast.error(t("Demo mode is read only. Create your own item to start."));
    return true;
  }

  async function handleNeverEmailAgain() {
    if (blockDemoAction()) return;
    try {
      await leadsApi.updateDoNotContact(lead.id, true);
      onSuppressionChange(lead.id, true);
      toast.success(
        t("{email} is excluded. You won't email them again.", {
          email: lead.email,
        }),
      );
    } catch {
      toast.error(t("Failed to update lead."));
    } finally {
      setInternalOpen(false);
    }
  }

  async function handleEmailAgain() {
    if (blockDemoAction()) return;
    try {
      await leadsApi.updateDoNotContact(lead.id, false);
      onSuppressionChange(lead.id, false);
      toast.success(t("You can email {email} again.", { email: lead.email }));
    } catch {
      toast.error(t("Failed to update lead."));
    } finally {
      setInternalOpen(false);
    }
  }

  function handleExport() {
    exportLeadCsv(lead);
    toast.success(t("Lead exported as CSV."));
    setInternalOpen(false);
  }

  function handleDelete() {
    if (blockDemoAction()) return;
    if (
      !confirm(t("Remove {email} from your overview?", { email: lead.email }))
    )
      return;
    hideLead(lead.id);
    onDeleted(lead.id);
    toast.success(t("Lead removed from the overview."));
    setInternalOpen(false);
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={handleToggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("Lead actions")}
        className="text-fg-faint transition-colors hover:text-fg-muted"
      >
        {open && !forceOpen ? <X size={18} /> : <MoreVertical size={18} />}
      </button>

      {open &&
        positioned &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            data-tour={dataTour}
            className={`fixed ${view === "status" ? "" : "w-44 py-1"} bg-surface border border-line rounded-xl shadow-lg z-[9999] overflow-hidden`}
            style={{ top: position.top, left: position.left }}
          >
            {view === "status" ? (
              <SetterStatusOptions
                lead={lead}
                onBack={() => setView("actions")}
                onPick={async (next, date) => {
                  setInternalOpen(false);
                  await applyStatus(lead, next, date);
                }}
              />
            ) : (
            <>
            {showStatus && (
              <button
                role="menuitem"
                onMouseDown={(e) => {
                  e.stopPropagation();
                  setView("status");
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-fg-2 hover:bg-subtle transition-colors"
              >
                <Flag size={13} />
                <span className="flex-1 text-left">{t("Status")}</span>
                <ChevronRight size={13} className="text-fg-faint" />
              </button>
            )}
            {lead.suppressed ? (
              <button
                role="menuitem"
                onMouseDown={(e) => {
                  e.stopPropagation();
                  handleEmailAgain();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-fg-2 hover:bg-subtle transition-colors"
              >
                <MailCheck size={13} />
                {t("Include Again")}
              </button>
            ) : (
              <button
                role="menuitem"
                onMouseDown={(e) => {
                  e.stopPropagation();
                  handleNeverEmailAgain();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-fg-2 hover:bg-subtle transition-colors"
              >
                <Ban size={13} />
                {t("Exclude")}
              </button>
            )}
            <button
              role="menuitem"
              onMouseDown={(e) => {
                e.stopPropagation();
                handleExport();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-fg-2 hover:bg-subtle transition-colors"
            >
              <Printer size={13} />
              {t("Export")}
            </button>
            <div className="my-1 border-t border-line-subtle" />
            <button
              role="menuitem"
              onMouseDown={(e) => {
                e.stopPropagation();
                handleDelete();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
            >
              <Trash2 size={13} />
              {t("Delete")}
            </button>
            </>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}
