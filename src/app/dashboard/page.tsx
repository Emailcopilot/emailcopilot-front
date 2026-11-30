"use client";

import { BarChart3, Bot, Send, Users } from "lucide-react";

import DashboardHeader from "@/components/layout/DashboardHeader";
import { useRouter } from "next/navigation";
import Chart, { DateRange } from "@/components/ui/overview/Chart";
import StatCard from "@/components/ui/overview/StatCard";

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
import SendFailuresBanner from "@/components/ui/overview/SendFailuresBanner";

const PERIOD_PARAM: Record<DateRange, AnalyticsPeriod> = {
  "Last 7 days": "7d",
  "Last 14 days": "14d",
  "Last 30 days": "30d",
};

export default function OverviewPage() {
  const { getAllLeads } = useLeadStore();
  const { copilots, getAllCopilots } = useCopilotStore();

  const router = useRouter();
  const { t, locale } = useI18n();

  const [period, setPeriod] = useState<DateRange>("Last 7 days");
  const { withFailures, totalFailed } = useSendFailures(copilots);

  useEffect(() => {
    // Leads feed the Departure card; copilots feed the Copilots card.
    getAllLeads();
    getAllCopilots();
  }, []);

  // Period numbers + chart come from GET /analytics/dashboard (dates in UTC).
  const analytics = useQuery({
    queryKey: ["analytics-dashboard", PERIOD_PARAM[period]],
    queryFn: () =>
      analyticsApi.dashboard(PERIOD_PARAM[period]).then((r) => r.data),
  });
  const summary = analytics.data?.summary;
  const live = !!summary;
  const dateLocale = locale === "en" ? "en-US" : locale;

  const comparisonLabel = useMemo(() => {
    const prev = analytics.data?.previous;
    if (!prev) return "";
    const fmt = (d: string) =>
      new Date(`${d}T12:00:00Z`).toLocaleDateString(dateLocale, {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      });
    return t("vs {range}", { range: `${fmt(prev.from)} - ${fmt(prev.to)}` });
  }, [analytics.data, dateLocale, t]);

  // Fallback while the analytics call is loading or failed: all-time total
  // over all copilots, period metrics greyed out.
  const totalSent = (copilots ?? []).reduce(
    (sum, c) => sum + (Number(c.emailsSent) || 0),
    0,
  );
  const num = (n: number) => n.toLocaleString(dateLocale);

  const stats = [
    {
      label: "Emails Sent",
      value: live ? num(summary.emailsSent.value) : num(totalSent),
      change: live ? summary.emailsSent.changePercent : 0,
      comparisonLabel,
      icon: Send,
      footnote: live ? undefined : t("All time"),
    },
    {
      label: "Replies",
      value: live ? num(summary.replies.value) : 0,
      change: live ? summary.replies.changePercent : 0,
      comparisonLabel,
      icon: BarChart3,
      comingSoon: !live,
    },
    {
      label: "Reply Rate",
      value: live ? `${summary.replyRate.value.toFixed(1)}%` : "0%",
      change: live ? summary.replyRate.changePercent : 0,
      comparisonLabel,
      icon: Users,
      comingSoon: !live,
    },
    {
      label: "Copilots",
      value: live ? summary.copilots.value : (copilots?.length ?? 0),
      change: 0,
      comparisonLabel,
      icon: Bot,
    },
  ];

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 xl:px-8 py-4 sm:py-5">
      <DashboardHeader
        title="Welcome back!👋"
        description={`Here's what's happening with your outreach today`}
        actionLabel="Create New Copilot"
        onAction={() => router.push("/dashboard/copilots/new")}
      />

      <SendFailuresBanner withFailures={withFailures} totalFailed={totalFailed} />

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
          />
        ))}
      </div>
      <Chart
        daily={analytics.data?.daily}
        range={period}
        onRangeChange={(newRange) => setPeriod(newRange)}
        comingSoon={analytics.isError}
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
        <CopilotsCard />
        <DepartureCard />
        <QuickStart />
      </div>
      <CopilotFooter />
    </div>
  );
}
