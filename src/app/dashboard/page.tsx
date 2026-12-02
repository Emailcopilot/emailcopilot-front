"use client";

import {
  AlertTriangle,
  BarChart3,
  Ban,
  Bot,
  Inbox,
  Send,
  SkipForward,
  Users,
} from "lucide-react";

import DashboardHeader from "@/components/layout/DashboardHeader";
import { useRouter } from "next/navigation";
import Chart, {
  type ExtraSeries,
  DateRange,
  buildLeadChartItems,
} from "@/components/ui/overview/Chart";
import StatCard from "@/components/ui/overview/StatCard";

import { getPeriodStats, getDateRange, periodToDays } from "@/lib/helpers";
import QuickStart from "@/components/ui/overview/QuickStart";
import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { analyticsApi, type AnalyticsPeriod } from "@/lib/api";
import DepartureCard from "@/components/ui/overview/DepartureCard";
import CopilotsCard from "@/components/ui/overview/CopilotsCard";
import CopilotFooter from "@/components/ui/NewCopilot/CopilotFooter";
import { useLeadStore } from "@/store/leadStore";
import { useCopilotStore } from "@/store/copilotStore";
import { useI18n } from "@/lib/i18n";
import { useSendFailures } from "@/lib/useSendFailures";
import { useAuth, useUser } from "@clerk/nextjs";
import { decodeJwtPayload, getDisplayUsername } from "@/lib/userDisplay";
import { useDemoMode } from "@/lib/demo/demo-mode";
import { DEMO_COPILOTS, DEMO_LEADS } from "@/lib/demo/demo-data";
import { TourTriggerButton } from "@/components/tour";

const PERIOD_PARAM: Record<DateRange, AnalyticsPeriod> = {
  "Last 7 days": "7d",
  "Last 14 days": "14d",
  "Last 30 days": "30d",
};

export default function OverviewPage() {
  const { leads, getAllLeads } = useLeadStore();
  const { copilots, getAllCopilots } = useCopilotStore();
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const { isDemo, exitDemo } = useDemoMode();

  const router = useRouter();
  const { t, locale } = useI18n();

  const [period, setPeriod] = useState<DateRange>("Last 7 days");
  const { withFailures, totalFailed, byDay, totals } = useSendFailures(
    isDemo ? [] : copilots,
    { includeUnsent: true },
  );
  const [displayUsername, setDisplayUsername] = useState("");

  useEffect(() => {
    if (!isLoaded) return;

    let cancelled = false;

    const loadUsername = async () => {
      try {
        const token = await getToken();
        const claims = token ? decodeJwtPayload(token) : null;
        if (!cancelled) setDisplayUsername(getDisplayUsername(claims, user));
      } catch {
        if (!cancelled) setDisplayUsername(getDisplayUsername(null, user));
      }
    };

    void loadUsername();

    return () => {
      cancelled = true;
    };
  }, [getToken, isLoaded, user]);

  useEffect(() => {
    if (isDemo) return;
    getAllLeads();
    getAllCopilots();
  }, [getAllCopilots, getAllLeads, isDemo]);

  const displayLeads = isDemo ? DEMO_LEADS : leads;
  const displayCopilots = isDemo ? DEMO_COPILOTS : copilots;

  const leadChartItems = useMemo(
    () => buildLeadChartItems(displayLeads, 60),
    [displayLeads],
  );

  // Period numbers + chart come from GET /analytics/dashboard (dates in UTC).
  const analytics = useQuery({
    queryKey: ["analytics-dashboard", PERIOD_PARAM[period]],
    queryFn: () =>
      analyticsApi.dashboard(PERIOD_PARAM[period]).then((r) => r.data),
    enabled: !isDemo,
  });
  const summary = analytics.data?.summary;
  const live = !!summary && !isDemo;
  const dateLocale = locale === "en" ? "en-US" : locale;

  const sentStats = useMemo(
    () =>
      getPeriodStats(
        leadChartItems.map((item) => ({
          date: item.date,
          value: item.emailsSent,
        })),
        period,
      ),
    [leadChartItems, period],
  );
  const replyStats = useMemo(
    () =>
      getPeriodStats(
        leadChartItems.map((item) => ({
          date: item.date,
          value: item.replies,
        })),
        period,
      ),
    [leadChartItems, period],
  );
  const replyRate =
    sentStats.total > 0 ? (replyStats.total / sentStats.total) * 100 : 0;

  const comparisonLabel = useMemo(() => {
    const prev = analytics.data?.previous;
    if (!prev) {
      return t("vs {range}", {
        range: getDateRange(
          periodToDays(period),
          locale === "en" ? "en-US" : locale,
        ),
      });
    }
    const fmt = (d: string) =>
      new Date(`${d}T12:00:00Z`).toLocaleDateString(dateLocale, {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      });
    return t("vs {range}", { range: `${fmt(prev.from)} - ${fmt(prev.to)}` });
  }, [analytics.data, dateLocale, locale, period, t]);

  // Fallback while the analytics call is loading or failed: all-time total
  // over all copilots, period metrics greyed out.
  const totalSent = (displayCopilots ?? []).reduce(
    (sum, c) => sum + (Number(c.emailsSent) || 0),
    0,
  );
  const num = (n: number) => n.toLocaleString(dateLocale);

  // Skipped / failed in the current vs previous period (UTC days, same ranges
  // as the analytics endpoint). Counted from the leads (useSendFailures).
  const range = analytics.data;
  const periodCount = (perDay: Record<string, number>) => {
    const sumRange = (
      perDay: Record<string, number>,
      r?: { from: string; to: string },
    ) =>
      r
        ? Object.entries(perDay)
            .filter(([day]) => day >= r.from && day <= r.to)
            .reduce((sum, [, n]) => sum + n, 0)
        : 0;
    const current = sumRange(perDay, range?.current);
    const previous = sumRange(perDay, range?.previous);
    const changePercent =
      previous === 0
        ? current > 0
          ? 100
          : 0
        : Math.round(((current - previous) / previous) * 100);
    return { current, changePercent };
  };
  const failedStats = periodCount(byDay.failed);
  const skippedStats = periodCount(byDay.skipped);

  const extraSeries: ExtraSeries[] = useMemo(
    () =>
      isDemo
        ? []
        : [
            { key: "new", label: "New", color: { light: "#8b5cf6", dark: "#a78bfa" }, dashed: true, byDay: byDay.new },
            { key: "skipped", label: "Skipped", color: { light: "#9ca3af", dark: "#94a3b8" }, byDay: byDay.skipped },
            { key: "failed", label: "Failed", color: { light: "#dc2626", dark: "#f87171" }, byDay: byDay.failed },
            { key: "excluded", label: "Excluded", color: { light: "#d97706", dark: "#fbbf24" }, dashed: true, byDay: byDay.excluded },
          ],
    [isDemo, byDay],
  );

  const stats = [
    {
      label: "New",
      value: isDemo ? 0 : num(totals.new),
      change: 0,
      comparisonLabel,
      icon: Inbox,
      footnote: t("Waiting to be sent"),
    },
    {
      label: "Emails Sent",
      value: live ? num(summary.emailsSent.value) : num(totalSent),
      change: live ? summary.emailsSent.changePercent : 0,
      comparisonLabel,
      icon: Send,
      footnote: live ? undefined : t("All time"),
      dataTour: "tour-dash-emails-sent",
    },
    {
      label: "Replies",
      value: live ? num(summary.replies.value) : replyStats.total,
      change: live ? summary.replies.changePercent : replyStats.percentageChange,
      comparisonLabel,
      icon: BarChart3,
      comingSoon: !live && !isDemo,
      dataTour: "tour-dash-replies",
    },
    {
      label: "Reply Rate",
      value: live ? `${summary.replyRate.value.toFixed(1)}%` : `${replyRate.toFixed(1)}%`,
      change: live ? summary.replyRate.changePercent : 0,
      comparisonLabel,
      icon: Users,
      comingSoon: !live && !isDemo,
      dataTour: "tour-dash-reply-rate",
    },
    {
      label: "Skipped",
      value: isDemo ? 0 : live ? num(skippedStats.current) : num(totals.skipped),
      change: live ? skippedStats.changePercent : 0,
      comparisonLabel,
      icon: SkipForward,
      footnote: live || isDemo ? undefined : t("All time"),
      lowerIsBetter: true,
    },
    {
      label: "Failed",
      value: isDemo ? 0 : live ? num(failedStats.current) : num(totalFailed),
      change: live ? failedStats.changePercent : 0,
      comparisonLabel,
      icon: AlertTriangle,
      footnote: live || isDemo ? undefined : t("All time"),
      lowerIsBetter: true,
      // Any failed email (any period) still needs attention.
      alert: !isDemo && totalFailed > 0,
      link:
        !isDemo && totalFailed > 0
          ? { href: "/dashboard/departure?status=failed", label: t("View in Departure") }
          : undefined,
      tooltip:
        !isDemo && totalFailed > 0
          ? withFailures.map((f) => `${f.copilotName}: ${f.failed}`).join("\n")
          : undefined,
    },
    {
      label: "Excluded",
      value: isDemo ? 0 : num(totals.excluded),
      change: 0,
      comparisonLabel,
      icon: Ban,
      footnote: t("All time"),
    },
    {
      label: "Copilots",
      value: live ? summary.copilots.value : (displayCopilots?.length ?? 0),
      change: 0,
      comparisonLabel,
      icon: Bot,
      dataTour: "tour-dash-copilots",
    },
  ];

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 xl:px-8 py-4 sm:py-5">
      <DashboardHeader
        title={
          displayUsername
            ? `Welcome back, ${displayUsername}!👋`
            : "Welcome back!👋"
        }
        description={`Here's what's happening with your outreach today`}
        actionLabel="Create New Copilot"
        actionDataTour="copilots-create"
        actionDemoExit
        secondaryAction={<TourTriggerButton fromBeginning />}
        onAction={() => {
          if (isDemo) {
            exitDemo("/dashboard/copilots/new");
            return;
          }
          router.push("/dashboard/copilots/new");
        }}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {stats.map((s, i) => (
          <StatCard
            key={i}
            icon={s.icon}
            label={s.label}
            value={s.value as string | number}
            change={s.change}
            comparisonLabel={s.comparisonLabel}
            comingSoon={"comingSoon" in s && s.comingSoon}
            footnote={"footnote" in s ? s.footnote : undefined}
            dataTour={"dataTour" in s ? s.dataTour : undefined}
            lowerIsBetter={"lowerIsBetter" in s && s.lowerIsBetter}
            alert={"alert" in s && s.alert}
            link={"link" in s ? s.link : undefined}
            tooltip={"tooltip" in s ? s.tooltip : undefined}
          />
        ))}
      </div>
      <Chart
        leads={displayLeads}
        daily={live ? analytics.data?.daily : undefined}
        extraSeries={extraSeries}
        range={period}
        onRangeChange={(newRange) => setPeriod(newRange)}
        comingSoon={!isDemo && analytics.isError}
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
        <CopilotsCard copilots={isDemo ? DEMO_COPILOTS : undefined} />
        <DepartureCard leads={isDemo ? DEMO_LEADS : undefined} />
        <QuickStart />
      </div>
      <CopilotFooter />
    </div>
  );
}