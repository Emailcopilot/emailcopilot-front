"use client";

import { useCallback, useState, useEffect, useRef } from "react";
import { Plus, Send } from "lucide-react";
import { copilotsApi } from "@/lib/api";
import { useRouter } from "next/navigation";
import CopilotTable, {
  type Copilot,
} from "@/components/layout/features/copilots/CopilotTable";
import CopilotCardsList from "@/components/layout/features/copilots/CopilotCardsList";
import CopilotBulkBar from "@/components/ui/copilots/CopilotBulkBar";
import CopilotToolbar from "@/components/ui/copilots/CopilotToolBar";
import ColumnsMenu, {
  COPILOT_COLUMNS,
  useCopilotColumns,
} from "@/components/ui/ColumnsMenu";
import TemplatesPagination from "@/components/ui/templates/Pagination";
import { useRowsPerPage } from "@/lib/hooks";
import DashboardHeader from "@/components/layout/DashboardHeader";
import CopilotLimitDialog from "@/components/ui/limits/CopilotLimitDialog";
import { copilotQuota, currentPlanId, higherTiers } from "@/lib/limits";
import { useBilling, billingKeys } from "@/lib/useBilling";
import { useQueryClient } from "@tanstack/react-query";
import { sortCopilotsArchivedLast } from "@/lib/sort-copilots";
import { useI18n } from "@/lib/i18n";
import { useDemoMode } from "@/lib/demo/demo-mode";
import { DEMO_COPILOTS } from "@/lib/demo/demo-data";
import { TourTriggerButton } from "@/components/tour";

export default function CopilotsPage() {
  const router = useRouter();
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const { isDemo, exitDemo } = useDemoMode();
  const { limits, plans, refetchLimits } = useBilling();
  const quota = copilotQuota(limits);
  const [limitDialogOpen, setLimitDialogOpen] = useState(false);
  const [copilots, setCopilots] = useState<Copilot[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const {
    hidden: hiddenColumns,
    toggle: toggleColumn,
    reset: resetColumns,
  } = useCopilotColumns();

  // Bulk selection: check rows or cards, then act on them in one go.
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  // Pagination state — same responsive rows-per-page as the templates table
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = useRowsPerPage(20);
  const fetchSeqRef = useRef(0);

  const fetchCopilots = useCallback(async () => {
    const seq = ++fetchSeqRef.current;
    try {
      setLoading(true);
      const res = await copilotsApi.getAll();
      if (seq !== fetchSeqRef.current) return;
      setCopilots(res.data);
      // Creating, deleting or archiving a copilot changes the plan usage.
      queryClient.invalidateQueries({ queryKey: billingKeys.limits() });
      if (res.data.length === 0) {
        router.push("/dashboard/copilots/new");
      }
    } catch {
      if (seq !== fetchSeqRef.current) return;
      setCopilots([]);
    } finally {
      if (seq === fetchSeqRef.current) {
        setLoading(false);
      }
    }
  }, [queryClient, router]);

  useEffect(() => {
    if (isDemo) {
      fetchSeqRef.current += 1;
      setCopilots(DEMO_COPILOTS);
      setLoading(false);
      return;
    }

    fetchCopilots();
  }, [fetchCopilots, isDemo]);

  // Deep link from the wizard's own guard (/dashboard/copilots?limit=copilots).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("limit") !== "copilots") return;
    setLimitDialogOpen(true);
    window.history.replaceState(null, "", "/dashboard/copilots");
  }, []);

  const planId = currentPlanId(limits);
  const tiers = higherTiers(plans, planId);

  async function handleCreate() {
    if (isDemo) {
      exitDemo("/dashboard/copilots/new");
      return;
    }

    if (limits && !limits.hasActivePlan) {
      router.push("/dashboard/billing?required=plan");
      return;
    }

    if (quota?.atLimit) {
      setLimitDialogOpen(true);
      return;
    }

    // Re-check right before entering the wizard so a stale cached count (e.g.
    // right after creating the last allowed copilot) never lets the user fill
    // the whole wizard only to fail on save. Fail open if the check fails.
    try {
      const fresh = await refetchLimits();
      if (copilotQuota(fresh.data)?.atLimit) {
        setLimitDialogOpen(true);
        return;
      }
    } catch {
      // Ignore and continue — the backend still enforces the limit.
    }

    router.push("/dashboard/copilots/new");
  }

  // Filter copilots based on status and search
  const filtered = copilots.filter((c) => {
    const matchesStatus =
      status === "all" || c.status.toLowerCase() === status.toLowerCase();
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Archive priority applies before pagination; keep newest-updated order within each group.
  const sorted = sortCopilotsArchivedLast(filtered, (a, b) =>
    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );

  // Calculate pagination
  const totalItems = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / perPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * perPage;
  const endIndex = startIndex + perPage;
  const paginatedData = sorted.slice(startIndex, endIndex);

  // Reset page when filters change, and when the viewport-derived page
  // size changes (otherwise a resize leaves a stale page offset)
  useEffect(() => {
    setCurrentPage(1);
  }, [status, search, perPage]);

  // Only rows you can see stay selected.
  useEffect(() => {
    setSelectedIds(new Set());
  }, [status, search, safeCurrentPage, perPage, viewMode]);

  return (
    <div data-setup-feedback-copilots aria-busy={loading} className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 xl:px-8 py-4 sm:py-5 [@media(min-height:1081px)]:flex [@media(min-height:1081px)]:min-h-full [@media(min-height:1081px)]:flex-col">
      {/* Header */}
      <DashboardHeader
        title="Copilots"
        description="Manage your automated outreach campaigns."
        actionLabel="Create New Copilot"
        actionDataTour="copilots-create"
        actionDemoExit
        secondaryAction={<TourTriggerButton fromBeginning />}
        onAction={handleCreate}
      />


      {/* Toolbar — while copilots are selected it turns into the bulk action bar */}
      {!isDemo && selectedIds.size > 0 ? (
        <CopilotBulkBar
          selected={copilots.filter((c) => selectedIds.has(c.id))}
          onSelectionChange={setSelectedIds}
          onDone={fetchCopilots}
          onCopilotLimit={() => setLimitDialogOpen(true)}
        />
      ) : (
        <div className="w-full p-2 border border-line mb-3 bg-surface rounded-lg">
          <CopilotToolbar
            search={search}
            onSearchChange={setSearch}
            status={status}
            onStatusChange={setStatus}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            actions={
              viewMode === "list" && (
                <div className="hidden md:block">
                  <ColumnsMenu
                    columns={COPILOT_COLUMNS}
                    locked={["Copilots", "Status", "Actions"]}
                    hidden={hiddenColumns}
                    onToggle={toggleColumn}
                    onReset={resetColumns}
                  />
                </div>
              )
            }
          />
        </div>
      )}

      {/* Content */}
      <div className="min-h-0 [@media(min-height:1081px)]:flex [@media(min-height:1081px)]:flex-1 [@media(min-height:1081px)]:flex-col">
        {loading ? (
          <div className="flex items-center justify-center h-48 text-fg-subtle text-sm">
            {t("Loading...")}
          </div>
        ) : copilots.length === 0 ? (
          <div className="  p-14 text-center ">
            <div className="w-14 h-14 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Send size={22} className="text-fg-muted" />
            </div>
            <h2 className="font-bold text-fg mb-2">{t("No copilots yet")}</h2>
            <p className="text-sm text-fg-muted mb-5 max-w-xs mx-auto">
              {t(
                "Build your first copilot to start sending personalized emails at scale.",
              )}
            </p>
            <button
              type="button"
              onClick={handleCreate}
              className="inline-flex items-center gap-2 btn-cta text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors"
            >
              <Plus size={15} /> {t("Create New Copilot")}
            </button>
          </div>
        ) : paginatedData.length === 0 ? (
          <div className="  p-10 text-center ">
            <p className="text-sm text-fg-muted">
              {t("No copilots match your filter.")}
            </p>
          </div>
        ) : viewMode === "grid" ? (
          <div className="min-h-105 overflow-y-auto [@media(min-height:1081px)]:flex-1 [@media(max-height:1080px)]:max-h-[calc(100dvh-270px)]">
            <CopilotCardsList
              copilots={paginatedData}
              onRefresh={fetchCopilots}
              readOnly={isDemo}
              selectedIds={isDemo ? undefined : selectedIds}
              onSelectionChange={isDemo ? undefined : setSelectedIds}
            />
          </div>
        ) : (
          <>
            {/* Phones: the wide table doesn't fit, show cards instead. */}
            <div className="md:hidden">
              <CopilotCardsList
                copilots={paginatedData}
                onRefresh={fetchCopilots}
                selectedIds={isDemo ? undefined : selectedIds}
                onSelectionChange={isDemo ? undefined : setSelectedIds}
              />
            </div>
            <div className="hidden md:contents">
              <CopilotTable
                copilots={paginatedData}
                onRefresh={fetchCopilots}
                readOnly={isDemo}
                selectedIds={selectedIds}
                onSelectionChange={setSelectedIds}
                hiddenColumns={hiddenColumns}
              />
            </div>
          </>
        )}
      </div>

      {/* Pagination */}
      {totalItems > 0 && (
        <div className="mt-4">
          <TemplatesPagination
            currentPage={safeCurrentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}

      <CopilotLimitDialog
        open={limitDialogOpen}
        currentPlanId={planId}
        used={quota?.used ?? 0}
        max={quota?.max ?? 0}
        tiers={tiers}
        onClose={() => setLimitDialogOpen(false)}
      />
    </div>
  );
}
