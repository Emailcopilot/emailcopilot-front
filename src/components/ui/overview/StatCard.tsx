"use client";

import { LucideIcon, ArrowUp, ArrowDown, MoveRight } from "lucide-react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  change?: number | string; // e.g. 12, -5 — percentage change or string ratio
  comparisonLabel?: string; // e.g. "vs previous period"
  /** Metric isn't live yet: card is greyed out and shows "Coming soon". */
  comingSoon?: boolean;
  /** Shown instead of the trend, e.g. "All time" when there is no period data. */
  footnote?: string;
  /** Tour target attribute for guided tour */
  dataTour?: string;
  /** For metrics where lower is better (e.g. Failed): a rise is red, a drop green. */
  lowerIsBetter?: boolean;
  /** Red border: something needs attention (e.g. failed emails). */
  alert?: boolean;
  /** Link at the bottom right (e.g. "View in Departure"). */
  link?: { href: string; label: string };
  /** Native tooltip on the card (e.g. failures per copilot). */
  tooltip?: string;
}

export default function StatCard({
  icon: Icon,
  label,
  value,
  change,
  comparisonLabel = "",
  comingSoon = false,
  footnote,
  dataTour,
  lowerIsBetter = false,
  alert = false,
  link,
  tooltip,
}: StatCardProps) {
  const { t } = useI18n();
  if (comingSoon) {
    return (
      <div
        data-tour={dataTour}
        className="bg-subtle border border-line rounded-lg p-5 w-full"
        title={t("This metric isn't live yet")}
      >
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center w-12 h-12 rounded-md bg-muted shrink-0">
            <Icon size={22} className="text-fg-subtle" strokeWidth={2} />
          </div>

          <div>
            <div className="text-sm font-semibold text-fg-subtle">{t(label)}</div>
            <div className="text-lg font-bold text-fg-faint mt-1">–</div>
          </div>
        </div>

        <div className="flex items-center gap-1 mt-6 text-xs">
          <span className="rounded-md bg-muted px-2 py-1 font-medium text-fg-muted">
            {t("Coming soon")}
          </span>
        </div>
      </div>
    );
  }

  const isNumericChange = typeof change === "number";
  // No change (0%) is neutral: grey, no arrow. Green/up only for real growth.
  const isFlat = isNumericChange && (change as number) === 0;
  const isPositive = isNumericChange ? (change as number) > 0 : true;
  const TrendIcon = isPositive ? ArrowUp : ArrowDown;
  const isGood = lowerIsBetter ? !isPositive : isPositive;
  const trendColor = isFlat
    ? "text-fg-muted"
    : isGood
      ? "text-emerald-500"
      : "text-red-500";
  const iconTone =
    label === "Replies"
      ? { bg: "bg-success/5", fg: "text-success" }
      : label === "Failed"
        ? { bg: "bg-red-500/5", fg: "text-red-500" }
        : label === "New"
          ? { bg: "bg-violet-500/5", fg: "text-violet-500" }
          : label === "Skipped"
            ? { bg: "bg-muted", fg: "text-fg-muted" }
            : label === "Excluded"
              ? { bg: "bg-amber-500/5", fg: "text-amber-500" }
              : { bg: "bg-primary/5", fg: "text-primary" };

  return (
    <div
      data-tour={dataTour}
      title={tooltip}
      className={`bg-surface border rounded-lg p-5 w-full ${alert ? "border-red-300 ring-1 ring-red-200" : "border-line"}`}
    >
      <div className="flex items-center gap-4">
        <div
          className={`flex items-center justify-center w-12 h-12 rounded-md ${iconTone.bg} shrink-0`}
        >
          <Icon
            size={22}
            className={iconTone.fg}
            strokeWidth={2}
          />
        </div>

        <div>
          <div className="text-sm font-semibold text-fg">{t(label)}</div>
          <div className="text-lg font-bold text-fg mt-1">{value}</div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1 mt-6 text-xs">
        {footnote ? (
          <span className="text-fg-muted">{footnote}</span>
        ) : label !== "Copilots" ? (
          <>
            {!isFlat && (
              <TrendIcon size={14} className={trendColor} strokeWidth={2.5} />
            )}
            <span className={`font-semibold ${trendColor}`}>
              {Math.abs(change as number)}%
            </span>
            {comparisonLabel && (
              <span className="text-fg-muted">{comparisonLabel}</span>
            )}
            {link && (
              <Link
                href={link.href}
                className={`ml-auto flex items-center gap-1 whitespace-nowrap font-semibold ${alert ? "text-red-600" : "text-primary"} hover:underline`}
              >
                {link.label}
                <MoveRight size={13} />
              </Link>
            )}
          </>
        ) : (
          <Link
            href="/dashboard/copilots"
            className="text-primary  flex w-full text-sm items-center justify-end gap-2 "
          >
            {t("View all")}
            <MoveRight size={14} />
          </Link>
        )}
      </div>
    </div>
  );
}
