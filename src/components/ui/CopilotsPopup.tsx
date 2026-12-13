import { useState, useEffect, useRef } from "react";
import { X, Mail, Loader2, Search } from "lucide-react";
import { Pagination } from "./Pagination";
import { copilotsApi } from "@/lib/api";
import CopilotStatus from "./CopilotStatus";
import { useI18n } from "@/lib/i18n";
import type { CopilotStatusType } from "@/store/copilotStore";
import { useDemoMode } from "@/lib/demo/demo-mode";
import type { DemoPopupCopilot } from "@/lib/demo/demo-data";

interface CopilotPopupProps {
  isOpen: boolean;
  onClose: (copilotId?: number, copilotName?: string) => void;
  demoCopilots?: DemoPopupCopilot[];
}

interface CopilotDataPopup {
  id: number;
  name: string;
  description?: string;
  status: CopilotStatusType;
  emailsSent: number;
  emailsOpened: number;
  emailsReplied: number;
  sendLimit: number;
  createdAt: string;
  lastRunAt: string | null;
  emailProfile?: {
    id: number;
    profileName: string;
    email: string;
  };
  targetAudience?: {
    id: number;
    name: string;
    country: string;
    searchQuery: string;
  };
}

const PAGE_SIZE = 12;

export function CopilotsPopup({
  isOpen,
  onClose,
  demoCopilots,
}: CopilotPopupProps) {
  const { t } = useI18n();
  const { isDemo } = useDemoMode();
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [copilotsList, setCopilotsList] = useState<CopilotDataPopup[]>([]);
  const [search, setSearch] = useState("");
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setSearch("");
      setPage(1);
    }
  }, [isOpen]);

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0 });
  }, [page]);

  const fetchCopilots = async () => {
    setLoading(true);
    await copilotsApi
      .getAll()
      .then((res) => {
        setCopilotsList(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        console.error("Failed to fetch copilots", err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    if (!isOpen) return;

    if (isDemo) {
      setCopilotsList(demoCopilots ?? []);
      setLoading(false);
      return;
    }

    fetchCopilots();
  }, [isOpen, isDemo, demoCopilots]);

  if (!isOpen) return null;

  const query = search.trim().toLowerCase();
  const visibleCopilots = query
    ? (copilotsList ?? []).filter((c) =>
        [c.name, c.description, c.targetAudience?.name]
          .filter(Boolean)
          .some((v) => v!.toLowerCase().includes(query)),
      )
    : (copilotsList ?? []);

  // All copilots come back in one response, so search and paging run here:
  // search looks through every copilot, then the matches are split into pages.
  const totalPages = Math.max(1, Math.ceil(visibleCopilots.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageCopilots = visibleCopilots.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/20 z-40 transition-opacity"
        onClick={() => onClose()}
      />

      {/* Modal */}
      <div className="fixed left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 h-[85vh] max-h-180 w-[90vw] max-w-225 bg-surface rounded-2xl shadow-2xl z-120 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-line-subtle bg-surface/80 backdrop-blur-xl shrink-0">
          <div>
            <h2 className="text-xl font-semibold bg-linear-to-r from-fg to-fg-soft bg-clip-text text-transparent line-clamp-1">
              {t("Your Copilots")}
            </h2>
            <div className="flex items-center gap-2 mt-1 text-fg-muted text-sm font-medium">
              <span>{t("Select one to view activity")}</span>
            </div>
          </div>
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative w-48 sm:w-64">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle"
              />
              <input
                autoFocus
                type="search"
                className="w-full rounded-lg border border-line bg-surface py-2 pl-9 pr-3 text-sm outline-none focus:border-line-strong focus:ring-2 focus:ring-line-subtle"
                placeholder={t("Search copilots...")}
                aria-label={t("Search copilots...")}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <button
              onClick={() => onClose()}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted text-fg-subtle hover:text-fg-soft transition-colors shrink-0"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content (scrollable) */}
        <div
          ref={contentRef}
          className="flex-1 overflow-y-auto px-6 py-5 bg-subtle/50"
        >
          {loading ? (
            <div className="flex justify-center py-16 text-fg-subtle">
              <Loader2 className="animate-spin" size={24} />
            </div>
          ) : copilotsList?.length === 0 ? (
            <div className="text-center py-16 text-fg-muted text-sm">
              {t("No copilot found.")}
            </div>
          ) : visibleCopilots.length === 0 ? (
            <div className="text-center py-16 text-fg-muted text-sm">
              {t("No copilots match your filter.")}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {pageCopilots.map((copilot) => (
                <div
                  key={copilot?.id}
                  onClick={() => onClose(copilot?.id, copilot?.name)}
                  className="bg-surface p-4 rounded-2xl   hover:border-primary/20 hover:bg-primary/5 transition-all duration-200 cursor-pointer group relative overflow-hidden flex  border border-line flex-col"
                >
                  {/* Name + status */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-semibold text-fg text-sm truncate group-hover:text-indigo-600 transition-colors">
                      {copilot?.name || t("Unnamed Copilot")}
                    </h3>

                    <CopilotStatus
                      status={copilot.status ? copilot.status : "draft"}
                      isSmall
                    />
                  </div>

                  {/* Description */}
                  <p
                    className="text-xs text-fg-muted line-clamp-2 mb-3 min-h-8"
                    title={copilot?.description}
                  >
                    {copilot?.description || t("No description")}
                  </p>

                  {/* Footer: scrape profile + emails sent */}
                  <div className="mt-auto flex items-center justify-between gap-2 pt-3 border-t border-line-subtle/80">
                    <div className="flex items-center gap-1.5 text-xs text-fg-soft min-w-0">
                      <div className="w-5 h-5 rounded-full bg-blue-50/80 flex items-center justify-center text-blue-600 shrink-0">
                        <Search size={11} />
                      </div>
                      <span
                        className="truncate"
                        title={copilot?.targetAudience?.name || t("No target audience")}
                      >
                        {copilot?.targetAudience?.name || t("No target audience")}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-medium text-fg-2 shrink-0">
                      <Mail size={12} className="text-emerald-500" />
                      <span>{t("{count} sent", { count: copilot?.emailsSent || 0 })}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pagination: fixed at the bottom, outside the scroll area */}
        {!loading && totalPages > 1 && (
          <div className="shrink-0 border-t border-line-subtle bg-subtle/50 px-6 py-4">
            <Pagination
              meta={{
                total: visibleCopilots.length,
                page: currentPage,
                limit: PAGE_SIZE,
                totalPages,
              }}
              currentPage={currentPage}
              onPageChange={setPage}
              showLimitSelector={false}
            />
          </div>
        )}
      </div>
    </>
  );
}
