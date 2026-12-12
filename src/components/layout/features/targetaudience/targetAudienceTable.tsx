import { EllipsisVertical, X, Search, Target } from "lucide-react";
import type { TargetAudience } from "@/store/copilotStore";
import TargetAudienceMenu from "@/components/ui/targetAudience/TargetAudienceMenu";
import TemplatesPagination from "@/components/ui/templates/Pagination";
import { useRowsPerPage } from "@/lib/hooks";
import { formatDate } from "@/lib/helpers";
import { useI18n } from "@/lib/i18n";
import { useState } from "react";
import {
  MULTI_LOCATION_ENABLED,
  hasMultipleLocations,
  searchedLocationLabel,
} from "@/lib/locations";

export interface TargetAudienceTableProps {
  targetAudiences: TargetAudience[];
  onRowMenuClick?: (audience: TargetAudience) => void;
  onEdit?: (audience: TargetAudience) => void;
  onDelete?: (audience: TargetAudience) => void;
  onDuplicate?: (audience: TargetAudience) => void;
  onCreateNew?: () => void;
  readOnly?: boolean;
}

function formatCount(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  return value.toLocaleString("en-US");
}

function getAudienceLocations(audience: TargetAudience) {
  const locations = audience.locations ?? [];
  const countries = locations.length
    ? locations.map((location) => location.country).filter(Boolean)
    : audience.country
      ? [audience.country]
      : [];
  const cityCount = locations.length
    ? new Set(locations.flatMap((location) => location.cities ?? [])).size
    : audience.city
      ? 1
      : 0;
  return { countries, cityCount };
}

// Audience size isn't calculated yet by the back-end (always 0). Greyed out
// until it is; flip to true to show the real numbers again.
const AUDIENCE_SIZE_LIVE = false;

const TABLE_HEADERS = [
  "Target Audience name",
  "Industry",
  "Countries",
  "Cities",
  "Est. Audience Size",
  "Last updated",
  "Actions",
];

const COLUMNS = "1.4fr 1.1fr 1.05fr 0.85fr 0.8fr 0.8fr 0.4fr";

function SearchInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="relative w-full sm:w-80">
      <Search
        size={20}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted"
      />
      <input
        type="text"
        placeholder={t("Search target audience...")}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={t("Search target audiences by name")}
        className="w-full h-10 border border-line rounded-lg pl-10 pr-4 text-sm bg-surface focus:outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
        style={{ color: "var(--color-fg-muted)" }}
      />
    </div>
  );
}

function AudienceRow({
  audience,
  openMenuId,
  setOpenMenuId,
  onEdit,
  onDelete,
  onDuplicate,
  readOnly = false,
}: {
  audience: TargetAudience;
  openMenuId: number | null;
  setOpenMenuId: (id: number | null) => void;
  onEdit?: (audience: TargetAudience) => void;
  onDelete?: (audience: TargetAudience) => void;
  onDuplicate?: (audience: TargetAudience) => void;
  readOnly?: boolean;
}) {
  const { t, locale } = useI18n();
  const dateLocale = locale === "en" ? "en-US" : locale;
  const { countries, cityCount } = getAudienceLocations(audience);
  const cityLabel =
    cityCount > 0
      ? t(cityCount === 1 ? "{count} city" : "{count} cities", {
          count: cityCount,
        })
      : t("All cities");
  // Until the scraper uses every location, say which one is really searched.
  const onlySearched =
    !MULTI_LOCATION_ENABLED && hasMultipleLocations(audience)
      ? t("Only {location} is searched for now", {
          location: searchedLocationLabel(audience),
        })
      : null;
  const menu = (
    <>
      <button
        type="button"
        onClick={() =>
          setOpenMenuId(openMenuId === audience.id ? null : audience.id)
        }
        className="text-fg-faint transition-colors hover:text-fg-muted"
        aria-haspopup="menu"
        aria-expanded={openMenuId === audience.id}
        aria-label={t("Row actions")}
      >
        {openMenuId === audience.id ? (
          <X size={18} />
        ) : (
          <EllipsisVertical size={18} />
        )}
      </button>
      {openMenuId === audience.id && (
        <TargetAudienceMenu
          id={audience.id}
          onDuplicate={(id) => {
            onDuplicate?.(audience);
            setOpenMenuId(null);
          }}
          onEdit={(id) => {
            onEdit?.(audience);
            setOpenMenuId(null);
          }}
          onDelete={(id) => {
            onDelete?.(audience);
            setOpenMenuId(null);
          }}
        />
      )}
    </>
  );

  return (
    <>
      {/* Desktop Row */}
      <div
        className="hidden lg:grid items-center px-5 py-6 border-b border-line hover:bg-subtle transition-colors"
        style={{ gridTemplateColumns: COLUMNS }}
      >
        <span className="font-semibold truncate pr-4 text-sm text-fg">
          {audience.name || "—"}
        </span>

        <span className="min-w-0 truncate text-sm text-fg">
          {audience.searchQuery || "—"}
        </span>

        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          {countries.length === 0 ? (
            <span className="text-sm text-fg">—</span>
          ) : (
            <>
              {countries.slice(0, 2).map((country) => (
                <span
                  key={country}
                  className="rounded-full bg-primary-light px-2.5 py-1 text-xs font-medium text-primary"
                >
                  {country}
                </span>
              ))}
              {countries.length > 2 && (
                <span className="rounded-full bg-muted px-2 py-1 text-xs font-medium text-fg-muted">
                  +{countries.length - 2}
                </span>
              )}
            </>
          )}
        </div>

        <div className="min-w-0 pr-3">
          <span className="text-sm text-fg">{cityLabel}</span>
          {onlySearched && (
            <p className="mt-1 text-xs leading-snug text-amber-700">
              {onlySearched}
            </p>
          )}
        </div>

        {AUDIENCE_SIZE_LIVE ? (
          <span className="text-sm text-fg">
            {formatCount(audience.resultsCount)}
          </span>
        ) : (
          <span
            className="text-xs text-fg-faint"
            title={t("Audience size isn't live yet")}
          >
            {t("Coming soon")}
          </span>
        )}

        <span className="text-sm text-fg">
          {formatDate(audience.updatedAt, dateLocale)}
        </span>

        <div className="flex items-center relative">{!readOnly && menu}</div>
      </div>

      {/* Mobile Row */}
      <div className="lg:hidden px-4 py-5 border-b border-line hover:bg-subtle transition-colors">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-semibold truncate text-sm text-fg">
                {audience.name || "—"}
              </span>
            </div>
            <div className="truncate text-xs text-fg-muted">
              {audience.searchQuery || "—"}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-fg-muted">
              {countries.length === 0 ? (
                <span>—</span>
              ) : (
                <>
                  {countries.slice(0, 2).map((country) => (
                    <span
                      key={country}
                      className="rounded-full bg-primary-light px-2 py-0.5 font-medium text-primary"
                    >
                      {country}
                    </span>
                  ))}
                  {countries.length > 2 && (
                    <span className="rounded-full bg-muted px-2 py-0.5 font-medium text-fg-muted">
                      +{countries.length - 2}
                    </span>
                  )}
                </>
              )}
              <span>{cityLabel}</span>
              {onlySearched && (
                <span className="basis-full text-amber-700">{onlySearched}</span>
              )}
              {AUDIENCE_SIZE_LIVE && (
                <>
                  {" · "}
                  {t("{count} leads", {
                    count: formatCount(audience.resultsCount),
                  })}
                </>
              )}
            </div>
            <div className="mt-0.5 text-xs text-fg-muted">
              {formatDate(audience.updatedAt, dateLocale)}
            </div>
          </div>
          {!readOnly && <div className="relative shrink-0">{menu}</div>}
        </div>
      </div>
    </>
  );
}

function EmptyState({ onCreateNew }: { onCreateNew?: () => void }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center justify-center py-12 sm:py-20 px-4">
      <div
        className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg flex items-center justify-center mb-4"
        style={{ backgroundColor: "var(--color-primary-light)" }}
      >
        <Target
          size={32}
          className="sm:hidden"
          style={{ color: "var(--color-primary)" }}
        />
        <Target
          size={40}
          className="hidden sm:block"
          style={{ color: "var(--color-primary)" }}
        />
      </div>
      <h3 className="font-bold mb-2 text-center text-lg leading-7 text-fg">
        {t("No Target Audiences Found")}
      </h3>
      <p className="mb-6 text-center text-sm leading-5 font-light text-fg-muted">
        {t("Create a target audience for easier access later")}
      </p>
      {onCreateNew && (
        <button
          onClick={onCreateNew}
          data-demo-exit="true"
          className="inline-flex items-center gap-2 btn-cta text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors"
        >
          {t("Create New Target Audience")}
        </button>
      )}
    </div>
  );
}

function TargetAudienceTable({
  targetAudiences = [],
  onEdit,
  onDelete,
  onRowMenuClick,
  onDuplicate,
  onCreateNew,
  readOnly = false,
}: TargetAudienceTableProps) {
  const { t } = useI18n();
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  // Same responsive rows-per-page as the templates table
  const perPage = useRowsPerPage(10);

  const filtered = targetAudiences.filter((a) =>
    a.name.toLowerCase().includes(query.toLowerCase()),
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedData = filtered.slice(
    (safeCurrentPage - 1) * perPage,
    safeCurrentPage * perPage,
  );

  function handleSearchChange(value: string) {
    setQuery(value);
    setCurrentPage(1);
  }

  return (
    <>
      <div className="bg-surface border border-line rounded-lg">
        {/* Card Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-4 sm:px-5 py-4 border-b border-line">
          <h2 className="font-bold text-lg leading-6 text-fg">
            {t("Your Target Audiences ({count})", { count: filtered.length })}
          </h2>
          <SearchInput value={query} onChange={handleSearchChange} />
        </div>

        {/* Desktop Table Header */}
        <div
          className="hidden lg:grid sticky top-0 z-30 bg-surface px-5 py-3 border-b border-line"
          style={{ gridTemplateColumns: COLUMNS }}
        >
          {TABLE_HEADERS.map((col) => (
            <span
              key={col}
              className={`font-normal text-xs leading-5 ${
                col === "Est. Audience Size" && !AUDIENCE_SIZE_LIVE
                  ? "text-fg-faint"
                  : "text-fg-subtle"
              }`}
            >
              {readOnly && col === "Actions" ? null : t(col)}
            </span>
          ))}
        </div>

        {/* Rows / Empty */}
        {filtered.length === 0 ? (
          <EmptyState onCreateNew={onCreateNew} />
        ) : (
          <div>
            {paginatedData.map((audience) => (
              <AudienceRow
                key={audience.id}
                audience={audience}
                openMenuId={openMenuId}
                setOpenMenuId={setOpenMenuId}
                onEdit={onEdit}
                onDelete={onDelete}
                onDuplicate={onDuplicate}
                readOnly={readOnly}
              />
            ))}
          </div>
        )}
      </div>

      {filtered.length > 0 && (
        <div className="mt-4">
          <TemplatesPagination
            currentPage={safeCurrentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </>
  );
}

export default TargetAudienceTable;
