"use client";

import React from "react";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import {
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { Lead } from "@/lib/types";
import { periodToDays } from "@/lib/helpers";

interface PerformanceDataPoint {
  date: string;
  emailsSent: number;
  replies: number;
  failed?: number;
}

export type DateRange = "Last 7 days" | "Last 14 days" | "Last 30 days";

interface PerformanceChartProps {
  leads?: Lead[];
  range?: DateRange;
  onRangeChange?: (range: DateRange) => void;
  /** Daily numbers aren't available yet: show a greyed-out placeholder. */
  comingSoon?: boolean;
  /** Day-by-day numbers from the API (YYYY-MM-DD, UTC). Used instead of leads. */
  daily?: { date: string; emailsSent: number; replies: number }[];
  /** Failed sends per UTC day (YYYY-MM-DD). When given, a red "Failed" line is drawn. */
  failedByDay?: Record<string, number>;
}

interface CustomTooltipPayloadItem {
  dataKey?: string | number;
  name?: string;
  value?: number | string;
  color?: string;
  stroke?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: CustomTooltipPayloadItem[];
}

export function buildLeadChartItems(leads: Lead[], daysBack: number = 60) {
  const countsByDate: Record<string, { emailsSent: number; replies: number }> =
    {};

  leads.forEach((lead) => {
    const rawDate = lead.sentAt || lead.createdAt;

    if (!rawDate) return;

    const dateObj = new Date(rawDate);

    if (isNaN(dateObj.getTime())) return;

    const key = dateObj.toISOString().split("T")[0];

    if (!countsByDate[key]) {
      countsByDate[key] = {
        emailsSent: 0,
        replies: 0,
      };
    }

    if (lead.status === "sent") {
      countsByDate[key].emailsSent += 1;
    }

    if (lead.status === "replied") {
      countsByDate[key].replies += 1;
    }
  });

  const result: {
    date: Date;
    emailsSent: number;
    replies: number;
  }[] = [];

  const today = new Date();
  today.setHours(12, 0, 0, 0);

  for (let i = daysBack; i >= 0; i--) {
    const d = new Date(today);

    d.setDate(d.getDate() - i);

    const key = d.toISOString().split("T")[0];

    result.push({
      date: d,
      emailsSent: countsByDate[key]?.emailsSent || 0,
      replies: countsByDate[key]?.replies || 0,
    });
  }

  return result;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="bg-surface border border-line rounded-lg px-3 py-2 shadow-md text-sm">
      <div className="font-semibold text-fg mb-1">{label}</div>
      {payload.map((p) => (
        // A value of 0 is shown neutral (grey) instead of in the series colour.
        <div
          key={p.dataKey}
          style={{ color: Number(p.value) === 0 ? "#9ca3af" : (p.stroke ?? p.color) }}
        >
          {p.name}: {p.value}
        </div>
      ))}
    </div>
  );
}

export default function PerformanceChart({
  leads = [],
  range: externalRange,
  onRangeChange,
  comingSoon = false,
  daily,
  failedByDay,
}: PerformanceChartProps) {
  const { t, locale } = useI18n();
  const { isDark } = useTheme();
  // Recharts draws SVG attributes, so pick concrete colors per theme.
  const chartColors = isDark
    ? { grid: "#263042", tick: "#6f7b8e", sent: "#60a5fa", replies: "#34d399", failed: "#f87171", activeDotStroke: "#121a26" }
    : { grid: "#f0f0f0", tick: "#9ca3af", sent: "#3b82f6", replies: "#1d8a68", failed: "#dc2626", activeDotStroke: "#ffffff" };
  const [internalRange, setInternalRange] =
    React.useState<DateRange>("Last 7 days");

  const activeRange = externalRange ?? internalRange;

  const handleRangeChange = (newRange: DateRange) => {
    if (onRangeChange) {
      onRangeChange(newRange);
    } else {
      setInternalRange(newRange);
    }
  };

  const chartItems = React.useMemo(
    () => buildLeadChartItems(leads, 60),
    [leads],
  );

  const data: PerformanceDataPoint[] = React.useMemo(() => {
    const dateLocale = locale === "en" ? "en-US" : locale;
    if (daily) {
      return daily.map((d) => ({
        // API dates are calendar days in UTC: format them as such.
        date: new Date(`${d.date}T12:00:00Z`).toLocaleDateString(dateLocale, {
          month: "short",
          day: "numeric",
          timeZone: "UTC",
        }),
        emailsSent: d.emailsSent,
        replies: d.replies,
        ...(failedByDay && { failed: failedByDay[d.date] ?? 0 }),
      }));
    }

    const days = periodToDays(activeRange);

    const items = chartItems.slice(-days);

    return items.map((item) => {
      return {
        date: item.date.toLocaleDateString(
          locale === "en" ? "en-US" : locale,
          { month: "short", day: "numeric" },
        ),
        emailsSent: item.emailsSent,
        replies: item.replies,
        ...(failedByDay && {
          failed: failedByDay[item.date.toISOString().slice(0, 10)] ?? 0,
        }),
      };
    });
  }, [daily, failedByDay, chartItems, activeRange, locale]);

  if (comingSoon) {
    return (
      <div
        className="bg-subtle border mb-8 border-line rounded-xl px-4 sm:px-6 py-5 font-sans w-full max-w-full"
        title={t("This metric isn't live yet")}
        data-tour="tour-dash-performance"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 mb-2">
          <h2 className="text-base font-semibold text-fg-subtle flex-1">
            {t("Performance")}
          </h2>
          <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-fg-muted">
            {t("Coming soon")}
          </span>
        </div>
        <div className="flex h-70 items-center justify-center rounded-lg border border-dashed border-line px-6 text-center text-sm text-fg-subtle">
          {t("Emails sent and replies per day will appear here soon.")}
        </div>
      </div>
    );
  }

  return (
    <div
      className="bg-surface border mb-8 border-line rounded-xl px-4 sm:px-6 py-5 font-sans w-full max-w-full"
      data-tour="tour-dash-performance"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 mb-2">
        <h2 className="text-base font-semibold text-fg flex-1">
          {t("Performance")}
        </h2>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex gap-2 items-center justify-center whitespace-nowrap">
            <div className="w-5 border-b-2 border-primary" />
            <p className="text-fg text-xs">{t("Emails Sent")}</p>
            <div className="w-5 border-b-2 border-dashed border-success" />
            <p className="text-fg text-xs">{t("Replies")}</p>
            {failedByDay && (
              <>
                <div
                  className="w-5 border-b-2"
                  style={{ borderColor: chartColors.failed }}
                />
                <p className="text-fg text-xs">{t("Failed")}</p>
              </>
            )}
          </div>

          <select
            value={activeRange}
            onChange={(e) => handleRangeChange(e.target.value as DateRange)}
            className="text-xs text-fg-2 border border-line rounded-md px-2 py-1 bg-surface cursor-pointer"
          >
            <option value="Last 7 days">{t("Last 7 days")}</option>
            <option value="Last 14 days">{t("Last 14 days")}</option>
            <option value="Last 30 days">{t("Last 30 days")}</option>
          </select>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={280}>
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
        >
          <defs>
            <linearGradient id="emailGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={chartColors.sent} stopOpacity={isDark ? 0.3 : 0.35} />
              <stop offset="95%" stopColor={chartColors.sent} stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid vertical={false} stroke={chartColors.grid} />

          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: chartColors.tick }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: chartColors.tick }}
          />

          <Tooltip content={<CustomTooltip />} />

          <Area
            type="monotone"
            dataKey="emailsSent"
            name={t("Emails Sent")}
            stroke={chartColors.sent}
            strokeWidth={2}
            fill="url(#emailGradient)"
            dot={{ r: 3, fill: chartColors.sent, strokeWidth: 0 }}
            activeDot={{ r: 5, stroke: chartColors.activeDotStroke }}
          />

          {failedByDay && (
            <Line
              type="monotone"
              dataKey="failed"
              name={t("Failed")}
              stroke={chartColors.failed}
              strokeWidth={1.5}
              dot={{ r: 3, fill: chartColors.failed, strokeWidth: 0 }}
              activeDot={{ r: 5, stroke: chartColors.activeDotStroke }}
            />
          )}

          <Line
            type="monotone"
            dataKey="replies"
            name={t("Replies")}
            stroke={chartColors.replies}
            strokeWidth={1.5}
            strokeDasharray="4 4"
            dot={{ r: 3, fill: chartColors.replies, strokeWidth: 0 }}
            activeDot={{ r: 5, stroke: chartColors.activeDotStroke }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
