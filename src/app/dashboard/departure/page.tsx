"use client";

import { Suspense, useState, useEffect, useRef, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import { Users, Search } from "lucide-react";
import { leadsApi } from "@/lib/api";
import type { Lead, PaginatedMeta, PreviousContact } from "@/lib/types";
import LeadStatus from "@/components/ui/departure/LeadStatus";
import LeadMenu, { getHiddenLeadIds } from "@/components/ui/departure/LeadMenu";
import { Pagination } from "@/components/ui/Pagination";
import EmailPreviewCard from "@/components/ui/EmialPreview";
import { CopilotsPopup } from "@/components/ui/CopilotsPopup";
import { templatesApi } from "@/lib/api";
import axios from "axios";
import { formatDateTime } from "@/lib/helpers";
import { useDebounce, useRowsPerPage } from "@/lib/hooks";
import DashboardHeader from "@/components/layout/DashboardHeader";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import ExportLeadsMenu from "@/components/ui/departure/ExportLeadsMenu";
import ColumnsMenu, {
  DEPARTURE_COLUMNS,
  useDepartureColumns,
} from "@/components/ui/ColumnsMenu";
import CopilotToolbar, {
  type StatusOption,
  type ViewMode,
} from "@/components/ui/copilots/CopilotToolBar";
import { useDemoMode } from "@/lib/demo/demo-mode";
import { useTour } from "@/components/tour";
import {
  DEMO_LEADS,
  DEMO_TEMPLATES,
  DEMO_EMAIL_PREVIEW,
  DEMO_POPUP_COPILOTS,
} from "@/lib/demo/demo-data";
import type { DemoPopupCopilot } from "@/lib/demo/demo-data";

/** Lead status filter. "excluded" = suppressed leads (any status). */
const LEAD_STATUS_OPTIONS: StatusOption[] = [
  { value: "all", label: "All status", dotClassName: "bg-blue-500" },
  { value: "new", label: "New", dotClassName: "bg-blue-500" },
  { value: "sent", label: "Sent", dotClassName: "bg-emerald-500" },
  { value: "replied", label: "Replied", dotClassName: "bg-violet-500" },
  { value: "skipped", label: "Skipped", dotClassName: "bg-slate-400" },
  { value: "failed", label: "Failed", dotClassName: "bg-rose-500" },
  { value: "excluded", label: "Excluded", dotClassName: "bg-orange-500" },
];

// The API ignores ?status= (Freedcamp "Status Filters"), so for a status
// filter we load every lead (limit max 100 per page) and filter here.
// Switch this to a normal paged request once the back-end filters.
const API_STATUS_FILTER = false;

/** Skipped because someone on the team already emailed this address (Freedcamp Task 8). */
function isAlreadyContacted(lead: Lead) {
  return (
    !lead.suppressed &&
    lead.status === "skipped" &&
    !!lead.errorMessage?.startsWith("Already contacted")
  );
}

/** The back-end reason in the app language (falls back to the original text). */
function reasonText(
  message: string,
  t: (key: string, params?: Record<string, string | number>) => string,
) {
  const domain = message.match(/^Already contacted from an (\S+) account$/);
  if (domain) {
    return t("Already contacted from an {domain} account", { domain: domain[1] });
  }
  if (message === "Already contacted through another copilot") {
    return t("Already contacted through another copilot");
  }
  return message;
}

function matchesStatus(lead: Lead, status: string) {
  if (status === "all") return true;
  if (status === "excluded") return !!lead.suppressed;
  const leadStatus = lead.status === "bounced" ? "failed" : lead.status || "sent";
  return !lead.suppressed && leadStatus === status;
}

/** Reason from the back-end for a failed, bounced or skipped lead (Freedcamp "a reason per lead"). */
function failureReason(lead: Lead): string | null {
  if (lead.suppressed || !lead.errorMessage?.trim()) return null;
  if (!["failed", "bounced", "skipped"].includes(lead.status)) return null;
  return lead.errorMessage.trim();
}

const MOCK_META: PaginatedMeta = {
  total: 50,
  page: 1,
  limit: 50,
  totalPages: 2,
};

const TOOLTIP_MARGIN = 8; // gap between trigger and tooltip, px
const TOOLTIP_MAX_WIDTH = 160; // matches max-w-40 (40 * 4px)
const VIEWPORT_PADDING = 8; // keep tooltip this far from screen edges

type TooltipPlacement = "top" | "bottom";

/**
 * Computes where the tooltip bubble should render based on the trigger's
 * current position in the viewport:
 * - Flips to "bottom" placement when there isn't enough room above the
 *   trigger (e.g. rows near the top of a scrolled/sticky-header table).
 * - Clamps horizontal position so the bubble never spills off-screen.
 */
function computeTooltipPosition(
  triggerEl: HTMLElement,
  tooltipEl: HTMLElement | null,
): { top: number; left: number; placement: TooltipPlacement } {
  const rect = triggerEl.getBoundingClientRect();
  const tooltipHeight = tooltipEl?.offsetHeight ?? 32;
  const tooltipWidth = tooltipEl?.offsetWidth ?? TOOLTIP_MAX_WIDTH;

  const spaceAbove = rect.top;
  const placement: TooltipPlacement =
    spaceAbove < tooltipHeight + TOOLTIP_MARGIN ? "bottom" : "top";

  const top =
    placement === "top"
      ? rect.top - tooltipHeight - TOOLTIP_MARGIN
      : rect.bottom + TOOLTIP_MARGIN;

  let left = rect.left + rect.width / 2 - tooltipWidth / 2;
  left = Math.max(
    VIEWPORT_PADDING,
    Math.min(left, window.innerWidth - tooltipWidth - VIEWPORT_PADDING),
  );

  return { top, left, placement };
}

function Tooltip({
  text,
  children,
  wide = false,
  onShow,
}: {
  text: React.ReactNode;
  children: React.ReactNode;
  /** Wider bubble without capitalisation, for a sentence with an email address. */
  wide?: boolean;
  onShow?: () => void;
}) {
  const triggerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    placement: TooltipPlacement;
  }>({ top: 0, left: 0, placement: "top" });

  const updatePosition = () => {
    if (!triggerRef.current) return;
    setCoords(computeTooltipPosition(triggerRef.current, tooltipRef.current));
  };

  // Recompute once the tooltip is in the DOM and measurable (its real
  // width/height aren't known until after it renders).
  useLayoutEffect(() => {
    if (visible) updatePosition();
  }, [visible]);

  if (!text) return <>{children}</>;

  return (
    <div
      ref={triggerRef}
      className="relative inline-block"
      onMouseEnter={() => {
        setVisible(true);
        onShow?.();
      }}
      onMouseLeave={() => setVisible(false)}
    >
      {children}

      {visible &&
        createPortal(
          <div
            ref={tooltipRef}
            role="tooltip"
            style={{ position: "fixed", top: coords.top, left: coords.left }}
            className={`${wide ? "w-60" : "min-w-30 max-w-40 capitalize"} pointer-events-none border border-line-subtle
                       px-3 py-1.5 rounded-md bg-surface text-fg-soft text-[10px]
                       text-center shadow-md whitespace-normal wrap-break-word
                       z-9999`}
          >
            {text}
            <div
              className={`absolute left-1/2 -translate-x-1/2 w-2 h-2 bg-surface rotate-45 ${
                coords.placement === "top"
                  ? "top-full -mt-1"
                  : "bottom-full -mb-1"
              }`}
            />
          </div>,
          document.body,
        )}
    </div>
  );
}

function LeadsPageContent() {
  const { t } = useI18n();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [meta, setMeta] = useState<PaginatedMeta>(MOCK_META);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const autoPerPage = useRowsPerPage(8);
  const [manualLimit, setManualLimit] = useState<number | null>(null);
  const effectiveLimit = manualLimit ?? autoPerPage;
  const [copilotId, setCopilotId] = useState<number | null>(null);
  const [copilotName, setCopilotName] = useState<string | null>("All Copilots");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const searchParams = useSearchParams();
  const { isDemo } = useDemoMode();
  const { activeStep } = useTour();
  const tourActionsStep = activeStep?.id === "dep-actions";
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const {
    hidden: hiddenColumns,
    isVisible,
    toggle: toggleColumn,
    reset: resetColumns,
  } = useDepartureColumns();
  const [loadingAll, setLoadingAll] = useState(false);
  // All leads for one copilot + search, kept while only the status changes.
  const allLeadsCacheRef = useRef<{ key: string; leads: Lead[] } | null>(null);
  const [activeLeadId, setActiveLeadId] = useState<number | null>(null);
  const [templateData, setTemplateData] = useState<{
    subject?: string;
    body?: string;
  } | null>(null);
  // Email a colleague already sent, per lead id (null = none found).
  const [previousContacts, setPreviousContacts] = useState<
    Record<number, PreviousContact | null>
  >({});
  const loadingPreviousRef = useRef(new Set<number>());
  const [previewSender, setPreviewSender] = useState<PreviousContact | null>(null);

  const loadPreviousContact = async (
    lead: Lead,
  ): Promise<PreviousContact | null> => {
    if (lead.id in previousContacts) return previousContacts[lead.id];
    if (isDemo || loadingPreviousRef.current.has(lead.id)) return null;
    loadingPreviousRef.current.add(lead.id);
    try {
      const res = await leadsApi.getById(lead.id);
      const data = res.data?.data || res.data;
      const contact: PreviousContact | null = data?.previousContact ?? null;
      setPreviousContacts((prev) => ({ ...prev, [lead.id]: contact }));
      return contact;
    } catch {
      return null;
    } finally {
      loadingPreviousRef.current.delete(lead.id);
    }
  };
  const abortControllerRef = useRef<AbortController | null>(null);
  const requestSeqRef = useRef(0);

  const handleShowPreview = async (lead: Lead) => {
    setActiveLeadId(lead.id);
    setTemplateData(null);
    setPreviewSender(null);

    // Already emailed by a colleague: show that email instead of the template.
    if (isAlreadyContacted(lead)) {
      const contact = await loadPreviousContact(lead);
      if (contact) {
        setPreviewSender(contact);
        setTemplateData({ subject: contact.subject, body: contact.body });
        return;
      }
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    if (lead.templateId) {
      if (isDemo) {
        setTemplateData(getDemoTemplateById(lead.templateId) ?? DEMO_EMAIL_PREVIEW);
        return;
      }

      try {
        const res = await templatesApi.getById(lead.templateId, {
          signal: abortController.signal,
        });
        const data = res.data?.data || res.data;
        setTemplateData({
          subject: data?.subject,
          body: data?.body,
        });
      } catch (error) {
        if (
          axios.isCancel(error) ||
          (error instanceof Error &&
            (error.name === "CanceledError" || error.name === "AbortError"))
        ) {
          // Request was cancelled by a newer one: nothing to do.
        } else {
          console.error("Failed to fetch template:", error);
        }
      }
    }
  };

  const handleClosePreview = () => {
    setActiveLeadId(null);
    setTemplateData(null);
    setPreviewSender(null);
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  };

  const debouncedSearchTerm = useDebounce(search, 300);
  useEffect(() => {
    const paramId = searchParams.get("copilotId");
    const paramName = searchParams.get("name");
    if (paramId && paramName) {
      setCopilotId(Number(paramId));
      setCopilotName(paramName);
    } else {
      setCopilotId(null);
    }
    // e.g. ?status=failed from the Overview banner / copilot "X failed" badge
    const paramStatus = searchParams.get("status");
    if (paramStatus && LEAD_STATUS_OPTIONS.some((o) => o.value === paramStatus)) {
      setStatusFilter(paramStatus);
    }
    setPage(1);
  }, [searchParams]);

  async function fetchAllLeads(
    targetCopilotId: number | null,
    trimmedSearch: string,
    seq: number,
  ): Promise<Lead[] | null> {
    const key = `${targetCopilotId ?? "all"}|${trimmedSearch}`;
    if (allLeadsCacheRef.current?.key === key)
      return allLeadsCacheRef.current.leads;
    setLoadingAll(true);
    const params = {
      limit: 100,
      ...(trimmedSearch ? { search: trimmedSearch } : {}),
      ...(targetCopilotId != null ? { copilotId: targetCopilotId } : {}),
    };
    const first = await leadsApi.getAll({ ...params, page: 1 });
    if (seq !== requestSeqRef.current) return null;
    let all: Lead[] = [...first.data.data];
    const totalPages: number = first.data.meta?.totalPages ?? 1;
    // 10 pages at a time keeps it fast without flooding the API.
    for (let start = 2; start <= totalPages; start += 10) {
      const pages = Array.from(
        { length: Math.min(10, totalPages - start + 1) },
        (_, i) => start + i,
      );
      const results = await Promise.all(
        pages.map((p) => leadsApi.getAll({ ...params, page: p })),
      );
      if (seq !== requestSeqRef.current) return null;
      results.forEach((r) => (all = all.concat(r.data.data)));
    }
    allLeadsCacheRef.current = { key, leads: all };
    return all;
  }

  async function fetchLeads(
    targetPage: number,
    targetLimit: number,
    targetCopilotId: number | null,
    targetSearch: string,
    targetStatus: string,
  ) {
    // Sequence guard: as-you-type search fires overlapping requests and only
    // the newest response may update the table.
    const seq = ++requestSeqRef.current;
    try {
      setLoading(true);

      if (isDemo) {
        let data = DEMO_LEADS;

        if (targetCopilotId != null) {
          data = data.filter(
            (lead) =>
              lead.id === targetCopilotId ||
              lead.copilotName === String(targetCopilotId),
          );
        }

        const trimmedSearch = targetSearch.trim();
        if (trimmedSearch) {
          const lower = trimmedSearch.toLowerCase();
          data = data.filter(
            (lead) =>
              lead.companyName.toLowerCase().includes(lower) ||
              lead.email.toLowerCase().includes(lower) ||
              lead.copilotName?.toLowerCase().includes(lower),
          );
        }

        if (seq !== requestSeqRef.current) return;

        const start = (targetPage - 1) * targetLimit;
        setLeads(data.slice(start, start + targetLimit));
        setMeta({
          total: data.length,
          page: targetPage,
          limit: targetLimit,
          totalPages: Math.max(1, Math.ceil(data.length / targetLimit)),
        });
        setLoading(false);
        return;
      }

      const trimmedSearch = targetSearch.trim();
      const hidden = getHiddenLeadIds();

      if (targetStatus !== "all" && !API_STATUS_FILTER) {
        const all = await fetchAllLeads(targetCopilotId, trimmedSearch, seq);
        if (!all || seq !== requestSeqRef.current) return;
        const filtered = all.filter(
          (lead) => !hidden.has(lead.id) && matchesStatus(lead, targetStatus),
        );
        const totalPages = Math.max(1, Math.ceil(filtered.length / targetLimit));
        const safePage = Math.min(targetPage, totalPages);
        setLeads(
          filtered.slice((safePage - 1) * targetLimit, safePage * targetLimit),
        );
        setMeta({
          total: filtered.length,
          page: safePage,
          limit: targetLimit,
          totalPages,
        });
        return;
      }

      const res = await leadsApi.getAll({
        page: targetPage,
        limit: targetLimit,
        ...(trimmedSearch ? { search: trimmedSearch } : {}),
        ...(targetCopilotId != null ? { copilotId: targetCopilotId } : {}),
        ...(targetStatus !== "all" ? { status: targetStatus } : {}),
      });
      if (seq !== requestSeqRef.current) return;
      setLeads(res.data.data.filter((lead: Lead) => !hidden.has(lead.id)));
      setMeta(res.data.meta);
    } catch {
      if (seq === requestSeqRef.current) {
        console.error("Failed to fetch leads");
      }
    } finally {
      if (seq === requestSeqRef.current) {
        setLoading(false);
        setLoadingAll(false);
      }
    }
  }

  useEffect(() => {
    fetchLeads(page, effectiveLimit, copilotId, debouncedSearchTerm, statusFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, effectiveLimit, copilotId, debouncedSearchTerm, statusFilter, isDemo]);

  // When the viewport-derived size changes and the user hasn't picked a
  // manual size, restart from page 1 so the new size applies from the top.
  // A manual selection always wins over the automatic size.
  useEffect(() => {
    if (manualLimit == null) {
      setPage(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPerPage]);

  // normalize URL to ensure it has a protocol (http or https)
  const normalizeUrl = (url: string) => {
    if (!url) return "#";

    return /^https?:\/\//i.test(url) ? url : `https://${url}`;
  };

  const getDemoTemplateById = (id: number | null) => {
    if (!id) return null;
    const template = DEMO_TEMPLATES.find((t) => t.id === id);
    return template
      ? { subject: template.subject, body: template.body }
      : null;
  };

  const handleLimitChange = (newLimit: number) => {
    setManualLimit(newLimit);
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handleDeleteLead = (id: number) => {
    allLeadsCacheRef.current = null;
    setLeads((prev) => prev.filter((lead) => lead.id !== id));
  };

  const handleSuppressionChange = (id: number, suppressed: boolean) => {
    allLeadsCacheRef.current = null;
    setLeads((prev) =>
      prev.map((lead) => (lead.id === id ? { ...lead, suppressed } : lead)),
    );
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    setPage(1);
  };

  const statusLabel =
    LEAD_STATUS_OPTIONS.find((o) => o.value === statusFilter)?.label ?? "";

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 xl:px-8 py-4 sm:py-5 [@media(min-height:1081px)]:flex [@media(min-height:1081px)]:min-h-full [@media(min-height:1081px)]:flex-col">
      <DashboardHeader
        title="Departure"
        description="Recipients who have been emailed by your copilots."
        actionLabel="Select Copilot"
        onAction={() => setIsSidebarOpen(true)}
      />

      {/* Search stays mounted through loading and empty states so typing
          keeps focus and a no-results query can always be cleared. */}
      <div className="w-full p-2 border border-line mb-3 bg-surface rounded-lg">
        <CopilotToolbar
          search={search}
          onSearchChange={handleSearchChange}
          status={statusFilter}
          onStatusChange={handleStatusChange}
          statusOptions={LEAD_STATUS_OPTIONS}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          searchPlaceholder="Search company, email, website or phone..."
          actions={
            <>
              {viewMode === "list" && (
                <div className="hidden lg:block">
                  <ColumnsMenu
                    columns={DEPARTURE_COLUMNS}
                    locked={["Copilot", "Status", "Actions"]}
                    hidden={hiddenColumns}
                    onToggle={toggleColumn}
                    onReset={resetColumns}
                  />
                </div>
              )}
              <ExportLeadsMenu />
            </>
          }
        />
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center gap-2 h-48 text-fg-subtle">
          {loadingAll && <Loader2 size={18} className="animate-spin" />}
          {loadingAll
            ? t("Loading all leads to filter by status…")
            : t("Loading...")}
        </div>
      ) : leads.length === 0 && statusFilter !== "all" && !search.trim() ? (
        <div className="bg-surface border border-line rounded-lg flex flex-col items-center justify-center py-12 px-6 text-center">
          <h2 className="font-semibold text-sm text-fg mb-1">
            {t("No results found")}
          </h2>
          <p className="text-sm text-fg-muted mb-4">
            {t('No leads with status "{status}".', { status: t(statusLabel) })}
          </p>
          <button
            onClick={() => handleStatusChange("all")}
            className="px-4 py-2 border border-line rounded-lg text-sm font-medium text-fg-2 hover:bg-subtle transition-colors"
          >
            {t("Show all")}
          </button>
        </div>
      ) : leads.length === 0 && search.trim() ? (
        <div className="bg-surface border border-line rounded-lg flex flex-col items-center justify-center py-12 px-6 text-center">
          <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center mx-auto mb-3">
            <Search size={18} className="text-fg-subtle" />
          </div>
          <h2 className="font-semibold text-sm text-fg mb-1">
            {t("No results found")}
          </h2>
          <p className="text-sm text-fg-muted mb-4">
            {t('No leads match "{query}". Try a different search term.', {
              query: search.trim(),
            })}
          </p>
          <button
            onClick={() => handleSearchChange("")}
            className="px-4 py-2 border border-line rounded-lg text-sm font-medium text-fg-2 hover:bg-subtle transition-colors"
          >
            {t("Clear search")}
          </button>
        </div>
      ) : leads.length === 0 ? (
        <div className=" min-h-120 flex flex-col items-center justify-center p-12 text-center ">
          <div className="w-12 h-12 bg-primary/5 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Users size={20} className="text-primary" />
          </div>
          <h2 className="font-bold text-fg mb-2">{t("No leads yet")}</h2>
          <p className="text-sm text-fg-muted mb-5">
            {t("Leads will appear here once your copilots start sending emails.")}
          </p>
        </div>
      ) : (
        <>
          {/* Mobile / tablet: one card per lead (the wide table only fits from lg). */}
          <div
            className={
              viewMode === "grid"
                ? "lg:grid lg:grid-cols-2 2xl:grid-cols-3 lg:gap-4 bg-surface lg:bg-transparent border border-line lg:border-0 rounded-lg overflow-hidden lg:overflow-visible mb-6"
                : "lg:hidden bg-surface border border-line rounded-lg overflow-hidden mb-6"
            }
            data-tour="tour-dep-table"
          >
            {leads.map((lead, index) => {
              const status = lead.suppressed
                ? "suppressed"
                : lead.status || "sent";
              return (
                <div
                  key={lead.id + index}
                  className={`px-4 py-4 border-b last:border-b-0 border-line ${
                    viewMode === "grid"
                      ? "lg:bg-surface lg:border lg:last:border-b lg:rounded-lg"
                      : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold truncate text-sm text-fg mb-1">
                        {lead.companyName || "—"}
                      </div>
                      {lead.email && (
                        <a
                          href={`mailto:${lead.email}`}
                          className="block truncate text-xs text-blue-500"
                        >
                          {lead.email}
                        </a>
                      )}
                      {(lead.website || lead.phone) && (
                        <div className="mt-0.5 truncate text-xs text-fg-muted">
                          {[lead.website, lead.phone]
                            .filter(Boolean)
                            .join(" · ")}
                        </div>
                      )}
                      <div className="mt-0.5 truncate text-xs text-fg-muted">
                        {lead.copilotName || t("Unknown Copilot")}
                        {lead.sentAt && <> · {formatDateTime(lead.sentAt)}</>}
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <LeadStatus status={status} isSmall />
                        <button
                          type="button"
                          onClick={() => handleShowPreview(lead)}
                          className="rounded-md px-2 py-1 text-[10px] font-medium"
                          style={{ backgroundColor: "var(--chip-info-bg)", color: "var(--chip-info-fg)" }}
                          data-tour={index === 0 ? "tour-dep-replies" : undefined}
                        >
                          {t("Show email")}
                        </button>
                      </div>
                    </div>
                    <div>
                      <LeadMenu
                        lead={lead}
                        onDeleted={handleDeleteLead}
                        onSuppressionChange={handleSuppressionChange}
                        forceOpen={index === 0 && tourActionsStep}
                        dataTour={
                          index === 0 && tourActionsStep
                            ? "tour-dep-actions-menu"
                            : undefined
                        }
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className={viewMode === "grid" ? "hidden" : "hidden lg:contents"}>
          <div
            className="bg-surface border border-line rounded-lg overflow-hidden mb-6 [@media(min-height:1081px)]:flex [@media(min-height:1081px)]:flex-1 [@media(min-height:1081px)]:flex-col"
            data-tour="tour-dep-table"
          >
            <div className="overflow-auto max-h-[calc(100dvh-320px)]">
              <table className="w-full text-sm min-w-225">
                <thead>
                  <tr className="border-b border-line bg-surface">
                    <th className="sticky top-0 z-30 bg-surface shadow-[inset_0_-1px_0_var(--color-line)] font-normal text-left text-xs leading-5 text-fg-subtle px-6 py-3">
                      Copilot
                    </th>
                    {isVisible("company") && (
                    <th className="sticky top-0 z-30 bg-surface shadow-[inset_0_-1px_0_var(--color-line)] font-normal text-left text-xs leading-5 text-fg-subtle px-6 py-3">
                      {t("Company")}
                    </th>
                    )}
                    {isVisible("address") && (
                    <th className="sticky top-0 z-30 bg-surface shadow-[inset_0_-1px_0_var(--color-line)] font-normal text-left text-xs leading-5 text-fg-subtle px-6 py-3">
                      {t("Address")}
                    </th>
                    )}
                    {isVisible("website") && (
                    <th className="sticky top-0 z-30 bg-surface shadow-[inset_0_-1px_0_var(--color-line)] font-normal text-left text-xs leading-5 text-fg-subtle px-6 py-3">
                      {t("Website")}
                    </th>
                    )}
                    {isVisible("email") && (
                    <th className="sticky top-0 z-30 bg-surface shadow-[inset_0_-1px_0_var(--color-line)] font-normal text-left text-xs leading-5 text-fg-subtle px-6 py-3">
                      {t("Email")}
                    </th>
                    )}
                    {isVisible("phone") && (
                    <th className="sticky top-0 z-30 bg-surface shadow-[inset_0_-1px_0_var(--color-line)] font-normal text-left text-xs leading-5 text-fg-subtle px-6 py-3">
                      {t("Phone")}
                    </th>
                    )}
                    {isVisible("audience") && (
                    <th className="sticky top-0 z-30 bg-surface shadow-[inset_0_-1px_0_var(--color-line)] font-normal text-left text-xs leading-5 bg-surface text-fg-subtle px-6 py-3">
                      {t("Target Audience")}
                    </th>
                    )}
                    {isVisible("sentAt") && (
                    <th className="sticky top-0 z-30 bg-surface shadow-[inset_0_-1px_0_var(--color-line)] font-normal text-left text-xs leading-5 text-fg-subtle px-6 py-3">
                      {t("Sent at")}
                    </th>
                    )}
                    {isVisible("template") && (
                    <th className="sticky top-0 z-30 bg-surface shadow-[inset_0_-1px_0_var(--color-line)] font-normal text-left text-xs leading-5 text-fg-subtle px-6 py-3">
                      {t("Template")}
                    </th>
                    )}
                    <th className="sticky top-0 right-22 z-40 bg-surface shadow-[inset_0_-1px_0_var(--color-line)] font-normal text-left text-xs leading-5  text-fg-subtle px-6 py-3">
                      {t("Status")}
                    </th>
                    <th className="sticky top-0 right-0 z-40 w-22 min-w-22 bg-surface shadow-[inset_0_-1px_0_var(--color-line)] font-normal text-center text-xs leading-5 text-fg-subtle px-5 py-3">
                      {t("Actions")}
                    </th>
                  </tr>
                </thead>
                <tbody className="max-h-75 overflow-y-auto">
                  {leads.map((lead, index) => (
                    <tr
                      key={lead.id + index}
                      className="group/row border-b text-sm border-line hover:bg-subtle transition-colors"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <Tooltip text={lead.copilotName || t("Unknown Copilot")}>
                            <a
                              target="_blank"
                              rel="noopener noreferrer"
                              href={`/dashboard/copilots#${lead.copilotName?.replace(" ", "-") || "unknown-copilot"}`}
                              className="font-semibold whitespace-nowrap text-sm text-fg"
                            >
                              {lead.copilotName || t("Unknown Copilot")}
                            </a>
                          </Tooltip>
                        </div>
                      </td>
                      {isVisible("company") && (
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <Tooltip text={lead.companyName}>
                            <div className="line-clamp-2 max-w-48 text-sm text-fg">
                              {lead.companyName}
                            </div>
                          </Tooltip>
                        </div>
                      </td>
                      )}
                      {isVisible("address") && (
                      <td className="px-6 py-5  ">
                        <div className=" text-fg-subtle hover:text-blue-500  gap-2 hover:bg-blue-50 rounded-lg transition-colors inline-flex items-center ">
                          {lead.address ? (
                            <Tooltip text={lead.address}>
                              <a
                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lead.address)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="line-clamp-2 max-w-48 text-sm text-fg"
                              >
                                {lead.address}
                              </a>
                            </Tooltip>
                          ) : (
                            <span className="text-fg-muted">-</span>
                          )}
                        </div>
                      </td>
                      )}
                      {isVisible("website") && (
                      <td className="px-6 py-5 ">
                        <div className="flex items-center gap-3">
                          <Tooltip text={lead?.website}>
                            <a
                              target="_blank"
                              rel="noopener noreferrer"
                              href={normalizeUrl(lead.website || "#")}
                              className="line-clamp-2 text-sm text-blue-500 hover:text-blue-600 transition-colors"
                            >
                              {lead.website}
                            </a>
                          </Tooltip>
                        </div>
                      </td>
                      )}
                      {isVisible("email") && (
                      <td className="px-6 py-5 relative">
                        <a
                          href={`mailto:${lead.email}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-blue-500 hover:text-blue-600 group transition-colors"
                        >
                          <Tooltip text={lead.email}>
                            <a
                              target="_blank"
                              rel="noopener noreferrer"
                              href={`mailto:${lead.email}`}
                              className="line-clamp-2 underline decoration-blue-200 underline-offset-4 transition-colors group-hover:decoration-blue-400"
                            >
                              {lead.email}
                            </a>
                          </Tooltip>
                        </a>
                      </td>
                      )}

                      {isVisible("phone") && (
                      <td className="px-6 py-5  text-fg-soft">
                        <div className="flex items-center gap-2 group relative ">
                          {lead.phone ? (
                            <>
                              <Tooltip text={lead.phone}>
                                <a
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  href={`https://wa.me/${lead.phone.replace("+", "")}`}
                                  className="whitespace-nowrap text-sm text-fg"
                                >
                                  {lead.phone}
                                </a>
                              </Tooltip>
                            </>
                          ) : (
                            <span className="text-fg-muted">-</span>
                          )}
                        </div>
                      </td>
                      )}
                      {isVisible("audience") && (
                      <td className="px-6 py-5  text-fg-soft">
                        <div className="flex items-center gap-2">
                          {lead.sourceQuery ? (
                            <>
                              <Tooltip text={lead.sourceQuery}>
                                <a
                                  href={`/dashboard/target-audiences#${lead.sourceQuery.replace(" ", "-")}`}
                                  className="whitespace-nowrap text-sm text-fg"
                                >
                                  {lead.sourceQuery}
                                </a>
                              </Tooltip>
                            </>
                          ) : (
                            <span className="text-fg-muted">-</span>
                          )}
                        </div>
                      </td>
                      )}

                      {isVisible("sentAt") && (
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <Tooltip
                            text={
                              lead.sentAt
                                ? formatDateTime(lead.sentAt)
                                : t("Unknown")
                            }
                          >
                            <div className="whitespace-nowrap text-sm text-fg">
                              {lead.sentAt
                                ? formatDateTime(lead.sentAt)
                                : t("Unknown")}
                            </div>
                          </Tooltip>
                        </div>
                      </td>
                      )}
                      {isVisible("template") && (
                      <td className="px-6 py-5 relative">
                        <div
                          className=" text-fg-subtle   gap-2  rounded-lg transition-colors inline-flex items-center justify-center cursor-pointer"
                          onClick={() => handleShowPreview(lead)}
                          data-tour={index === 0 ? "tour-dep-replies" : undefined}
                        >
                          <div
                            className="inline-flex items-center justify-center rounded-md px-3 py-2 text-[12px] font-medium capitalize transition-colors hover:brightness-95"
                            style={{
                              backgroundColor: "var(--chip-info-bg)",
                              color: "var(--chip-info-fg)",
                            }}
                          >
                            {t("show")}
                          </div>
                        </div>
                      </td>
                      )}
                      <td className="px-6 py-5 sticky right-22 z-20 bg-surface group-hover/row:bg-subtle shadow-[inset_0_-1px_0_var(--color-line)] align-middle transition-colors">
                        <div className="flex items-center gap-2 ">
                          <Tooltip
                            wide={!!failureReason(lead)}
                            onShow={
                              isAlreadyContacted(lead)
                                ? () => loadPreviousContact(lead)
                                : undefined
                            }
                            text={
                              isAlreadyContacted(lead) ? (
                                <>
                                  <span className="block font-semibold">
                                    {reasonText(lead.errorMessage!, t)}
                                  </span>
                                  {previousContacts[lead.id] && (
                                    <span className="block">
                                      {previousContacts[lead.id]!.fromEmail} ·{" "}
                                      {formatDateTime(previousContacts[lead.id]!.sentAt)}
                                    </span>
                                  )}
                                </>
                              ) : failureReason(lead) ? (
                                failureReason(lead)
                              ) : lead.suppressed ? (
                                t("Excluded")
                              ) : (
                                t(
                                  lead.status === "bounced"
                                    ? "Failed"
                                    : lead.status.charAt(0).toUpperCase() +
                                        lead.status.slice(1) || "Sent",
                                )
                              )
                            }
                          >
                            <LeadStatus
                              status={
                                lead.suppressed
                                  ? "suppressed"
                                  : lead.status || "sent"
                              }
                            />
                          </Tooltip>
                        </div>
                      </td>
                      <td className="px-5 py-5 sticky w-22 min-w-22 align-middle right-0 z-20 bg-surface group-hover/row:bg-subtle shadow-[inset_0_-1px_0_var(--color-line)] transition-colors">
                        <div className="flex items-center justify-center">
                          <LeadMenu
                            lead={lead}
                            onDeleted={handleDeleteLead}
                            onSuppressionChange={handleSuppressionChange}
                            forceOpen={index === 0 && tourActionsStep}
                            dataTour={
                              index === 0 && tourActionsStep
                                ? "tour-dep-actions-menu"
                                : undefined
                            }
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          </div>

          {meta && (
            <Pagination
              meta={meta}
              currentPage={page}
              onPageChange={handlePageChange}
              onLimitChange={handleLimitChange}
            />
          )}
        </>
      )}

      {activeLeadId && (
        <EmailPreviewCard
          title={previewSender ? t("Already sent by a colleague") : undefined}
          notice={
            previewSender
              ? t("Sent by {email} on {date}", {
                  email: previewSender.fromEmail,
                  date: formatDateTime(previewSender.sentAt),
                })
              : undefined
          }
          subject={
            templateData?.subject ||
            (templateData === null ? t("Loading...") : undefined)
          }
          body={
            templateData?.body ||
            (templateData === null ? t("Loading...") : undefined)
          }
          onClose={handleClosePreview}
        />
      )}

      <CopilotsPopup
        isOpen={isSidebarOpen}
        demoCopilots={isDemo ? DEMO_POPUP_COPILOTS : undefined}
        onClose={(selectedId, selectedName) => {
          setIsSidebarOpen(false);
          if (selectedId) {
            setCopilotId(selectedId);
            setPage(1);
          }
          if (selectedName) {
            setCopilotName(selectedName + " Copilot");
          }
        }}
      />
    </div>
  );
}

export default function LeadsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-8 px-4 w-full mx-auto flex items-center justify-center min-h-100">
          <div className="flex items-center gap-3 text-fg-muted">
            <Loader2 size={20} className="animate-spin" />
            <span>Loading...</span>
          </div>
        </div>
      }
    >
      <LeadsPageContent />
    </Suspense>
  );
}
