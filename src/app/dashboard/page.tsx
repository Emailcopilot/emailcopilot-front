"use client";

import { BarChart3, Bot, Send, Users } from "lucide-react";

import DashboardHeader from "@/components/layout/DashboardHeader";
import { useRouter } from "next/navigation";
import Chart, {
  DateRange,
  buildLeadChartItems,
} from "@/components/ui/overview/Chart";
import StatCard from "@/components/ui/overview/StatCard";

import { getPeriodStats, getDateRange, periodToDays } from "@/lib/helpers";
import QuickStart from "@/components/ui/overview/QuickStart";
import { useState, useEffect, useMemo } from "react";
import DepartureCard from "@/components/ui/overview/DepartureCard";
import CopilotsCard from "@/components/ui/overview/CopilotsCard";
import CopilotFooter from "@/components/ui/NewCopilot/CopilotFooter";
import { useLeadStore } from "@/store/leadStore";
import { useCopilotStore } from "@/store/copilotStore";
import { useI18n } from "@/lib/i18n";
import { useSendFailures } from "@/lib/useSendFailures";
import SendFailuresBanner from "@/components/ui/overview/SendFailuresBanner";
import { useAuth, useUser } from "@clerk/nextjs";
import { decodeJwtPayload, getDisplayUsername } from "@/lib/userDisplay";
import { useDemoMode } from "@/lib/demo/demo-mode";
import { DEMO_COPILOTS, DEMO_LEADS } from "@/lib/demo/demo-data";
import { TourTriggerButton } from "@/components/tour";

/**
 * The API has no per-day stats yet (GET /leads returns 20 leads and sentAt is
 * empty), so period numbers and the chart are greyed out. Flip to true once the
 * back-end delivers daily stats.
 */
const DAILY_STATS_LIVE = false;

export default function OverviewPage() {
  const { leads, getAllLeads } = useLeadStore();
  const { copilots, getAllCopilots } = useCopilotStore();
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const { isDemo, exitDemo } = useDemoMode();

  const router = useRouter();
  const { t, locale } = useI18n();

  const [period, setPeriod] = useState<DateRange>("Last 7 days");
  const { withFailures, totalFailed } = useSendFailures(isDemo ? [] : copilots);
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

  const comparisonLabel = useMemo(
    () =>
      t("vs {range}", {
        range: getDateRange(
          periodToDays(period),
          locale === "en" ? "en-US" : locale,
        ),
      }),
    [period, t, locale],
  );

  // Total over all copilots, accurate until daily stats exist.
  const totalSent = (displayCopilots ?? []).reduce(
    (sum, c) => sum + (Number(c.emailsSent) || 0),
    0,
  );

  const stats = [
    {
      label: "Emails Sent",
      value: DAILY_STATS_LIVE
        ? sentStats.total
        : totalSent.toLocaleString(locale === "en" ? "en-US" : locale),
      change: sentStats.percentageChange,
      comparisonLabel,
      icon: Send,
      footnote: DAILY_STATS_LIVE ? undefined : t("All time"),
      dataTour: "tour-dash-emails-sent",
    },
    {
      label: "Replies",
      value: replyStats.total,
      change: replyStats.percentageChange,
      comparisonLabel,
      icon: BarChart3,
      comingSoon: !isDemo,
      dataTour: "tour-dash-replies",
    },
    {
      label: "Reply Rate",
      value: `${replyRate.toFixed(1)}%`,
      change: 0,
      comparisonLabel,
      icon: Users,
      comingSoon: !isDemo,
      dataTour: "tour-dash-reply-rate",
    },
    {
      label: "Copilots",
      value: displayCopilots?.length ?? 0,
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
            dataTour={"dataTour" in s ? s.dataTour : undefined}
          />
        ))}
      </div>
      <Chart
        leads={displayLeads}
        range={period}
        onRangeChange={(newRange) => setPeriod(newRange)}
        comingSoon={!DAILY_STATS_LIVE && !isDemo}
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
