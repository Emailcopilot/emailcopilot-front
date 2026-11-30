"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Bell,
  ChevronRight,
  Inbox,
  Loader2,
  MailCheck,
  PlaneTakeoff,
  TriangleAlert,
  Users,
} from "lucide-react";
import { copilotsApi, leadsApi } from "@/lib/api";
import { emailQuota } from "@/lib/limits";
import { useBilling } from "@/lib/useBilling";
import { useI18n } from "@/lib/i18n";

type Schedule = {
  sendLimit?: number | null;
  sendLimitActive?: boolean;
  activeDays?: number[];
  sendingHours?: { start?: string; end?: string } | null;
  sendingHoursActive?: boolean;
  timezone?: string;
};

type LaunchedCopilot = {
  id: number;
  name: string;
  status?: string;
  emailAccount?: { email?: string } | null;
  targetAudience?: { resultsCount?: number | null } | null;
  flightSchedule?: Schedule | null;
};

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** [1,2,3,4,5] → "Mon – Fri", [1,3] → "Mon, Wed". */
function formatDays(days: number[] = [], t: (s: string) => string): string {
  const sorted = [...new Set(days)].filter((d) => d >= 1 && d <= 7).sort((a, b) => a - b);
  if (sorted.length === 0) return "—";
  const runs: string[] = [];
  let start = sorted[0];
  let prev = sorted[0];
  const push = () =>
    runs.push(
      start === prev
        ? t(DAY_LABELS[start - 1])
        : `${t(DAY_LABELS[start - 1])} – ${t(DAY_LABELS[prev - 1])}`,
    );
  for (const d of sorted.slice(1)) {
    if (d === prev + 1) {
      prev = d;
      continue;
    }
    push();
    start = prev = d;
  }
  push();
  return runs.join(", ");
}

/** Weekday (1=Mon … 7=Sun) and minutes since midnight in a timezone. */
function nowIn(timeZone: string, date: Date) {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(date);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
    return {
      day: DAY_LABELS.indexOf(get("weekday")) + 1,
      minutes: Number(get("hour")) * 60 + Number(get("minute")),
    };
  } catch {
    return { day: ((date.getDay() + 6) % 7) + 1, minutes: date.getHours() * 60 + date.getMinutes() };
  }
}

function toMinutes(time?: string): number | null {
  if (!time || !/^\d{2}:\d{2}$/.test(time)) return null;
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/** How many days from today the first send window opens (0 = today), or null. */
function daysUntilFirstSend(schedule: Schedule, date = new Date()): number | null {
  const days = schedule.activeDays ?? [];
  if (days.length === 0) return null;
  const { day, minutes } = nowIn(schedule.timezone || "UTC", date);
  const end = schedule.sendingHoursActive ? toMinutes(schedule.sendingHours?.end) : null;
  const todayOpen = days.includes(day) && (end === null || minutes < end);
  if (todayOpen) return 0;
  for (let i = 1; i <= 7; i++) {
    const next = ((day - 1 + i) % 7) + 1;
    if (days.includes(next)) return i;
  }
  return null;
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex-1 min-w-[140px] rounded-xl bg-primary-light px-3 py-4">
      <span className="block text-lg font-bold text-fg">{value}</span>
      <span className="mt-1 block text-xs text-fg-muted">{label}</span>
    </div>
  );
}

function LaunchedContent() {
  const { t, locale } = useI18n();
  const params = useSearchParams();
  const id = Number(params.get("id"));
  const { limits } = useBilling();
  const quota = emailQuota(limits);

  const [copilot, setCopilot] = useState<LaunchedCopilot | null>(null);
  const [queued, setQueued] = useState<number | null>(null);
  const [lastTest, setLastTest] = useState<{ toEmail?: string; createdAt?: string } | null>(null);
  const [failed, setFailed] = useState(false);
  // Lets the setup-feedback popup appear here, but only after the user has
  // had a moment to read the confirmation.
  const [feedbackReady, setFeedbackReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setFeedbackReady(true), 4000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (params.get("demo") === "true" || id === -101) {
      setCopilot({
        id: -101,
        name: "Enterprise Saas Outreach Demo",
        status: "active",
        emailAccount: { email: "alex.growth@acme-corp.com" },
        targetAudience: { resultsCount: 450 },
        flightSchedule: {
          sendLimit: 30,
          sendLimitActive: true,
          activeDays: [1, 2, 3, 4, 5],
          sendingHours: { start: "09:00", end: "17:00" },
          sendingHoursActive: true,
          timezone: "UTC",
        },
      });
      setQueued(450);
      return;
    }
    if (!Number.isSafeInteger(id) || id < 1) {
      setFailed(true);
      return;
    }
    let cancelled = false;
    copilotsApi
      .getById(id)
      .then((res) => {
        if (!cancelled) setCopilot(res.data);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    leadsApi
      .getAll({ copilotId: id, page: 1, limit: 1 })
      .then((res) => {
        if (!cancelled) setQueued(Number(res.data?.meta?.total) || 0);
      })
      .catch(() => {
        if (!cancelled) setQueued(0);
      });
    copilotsApi
      .testEmailStatus(id)
      .then((res) => {
        const latest = res.data?.latestTest as
          | { status?: string; toEmail?: string; createdAt?: string }
          | null
          | undefined;
        if (!cancelled && latest?.status === "success") setLastTest(latest);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [id]);

  const fmt = (n: number) => n.toLocaleString(locale === "en" ? "en-US" : locale);

  if (failed) {
    return (
      <div className="mx-auto max-w-[860px] rounded-2xl border border-line bg-surface p-10 text-center">
        <h2 className="text-xl font-bold text-fg">{t("Copilot launched")}</h2>
        <p className="mt-2 text-sm text-fg-muted">
          {t("Your copilot is live. You can follow it from Copilots and Departure.")}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/dashboard/copilots" className="btn-cta rounded-lg px-5 py-2.5 text-sm font-semibold">
            {t("Go to Copilots")}
          </Link>
        </div>
      </div>
    );
  }

  if (!copilot) {
    return (
      <div className="flex h-64 items-center justify-center gap-2 text-fg-muted">
        <Loader2 size={18} className="animate-spin" />
        {t("Loading...")}
      </div>
    );
  }

  const schedule = copilot.flightSchedule ?? {};
  const email = copilot.emailAccount?.email ?? "";
  const live = copilot.status === "active" || copilot.status === "running";
  const companies =
    queued && queued > 0
      ? queued
      : copilot.targetAudience?.resultsCount && copilot.targetAudience.resultsCount > 0
        ? copilot.targetAudience.resultsCount
        : null;

  const pace =
    schedule.sendLimitActive && schedule.sendLimit
      ? t("{n} a day", { n: schedule.sendLimit })
      : t("without a daily limit");
  const sendWindow =
    schedule.sendingHoursActive && schedule.sendingHours?.start && schedule.sendingHours?.end
      ? t("between {start} and {end}", {
          start: schedule.sendingHours.start,
          end: schedule.sendingHours.end,
        })
      : t("at any time of day");

  let when: string;
  if (quota?.atLimit && quota.resetAt) {
    when = t("on {date}", {
      date: new Date(quota.resetAt).toLocaleDateString(locale === "en" ? "en-US" : locale, {
        day: "numeric",
        month: "long",
      }),
    });
  } else {
    const inDays = daysUntilFirstSend(schedule);
    if (inDays === 0 || inDays === null) when = t("today");
    else if (inDays === 1) when = t("tomorrow");
    else {
      const d = new Date();
      d.setDate(d.getDate() + inDays);
      when = t("on {date}", {
        date: d.toLocaleDateString(locale === "en" ? "en-US" : locale, { weekday: "long" }),
      });
    }
  }

  const departureHref = `/dashboard/departure?copilotId=${copilot.id}&name=${encodeURIComponent(copilot.name)}`;

  return (
    <>
      {feedbackReady && <div data-setup-feedback-launched hidden />}
      <nav className="mb-4 flex items-center gap-1.5 text-sm text-fg-muted">
        <Link href="/dashboard/copilots" className="hover:text-fg">
          {t("Copilots")}
        </Link>
        <ChevronRight size={14} />
        <span className="font-medium text-primary">{copilot.name}</span>
      </nav>

      <div
        data-tour="tour-launched-summary"
        className="mx-auto max-w-[860px] rounded-2xl border border-line bg-surface px-6 py-9 text-center sm:px-10"
      >
        <div className="mx-auto mb-5 grid h-[74px] w-[74px] place-items-center rounded-full bg-emerald-50">
          <PlaneTakeoff size={34} strokeWidth={1.7} className="text-emerald-700" />
        </div>
        <h1 className="text-[28px] font-bold tracking-tight text-fg sm:text-[30px]">
          {t("Copilot launched")}
        </h1>
        <p className="mx-auto mt-2 max-w-[640px] text-[14.5px] leading-relaxed text-fg-2">
          <b className="text-fg">{copilot.name}</b>{" "}
          {email
            ? t("is now live. The first emails leave {when} from {email}, {pace}, {window}.", {
                when,
                email,
                pace,
                window: sendWindow,
              })
            : t("is now live. The first emails leave {when}, {pace}, {window}.", {
                when,
                pace,
                window: sendWindow,
              })}
        </p>

        <div data-tour="tour-launched-stats" className="mt-7 flex flex-wrap gap-3">
          <Stat
            value={live ? t("Live") : t(copilot.status ?? "—")}
            label={t("Status")}
          />
          <Stat
            value={companies != null ? fmt(companies) : t("Searching…")}
            label={t("Companies queued")}
          />
          <Stat
            value={
              schedule.sendLimitActive && schedule.sendLimit
                ? t("{n} / day", { n: schedule.sendLimit })
                : t("Unlimited")
            }
            label={t("Sending pace")}
          />
          <Stat value={formatDays(schedule.activeDays, t)} label={t("Active days")} />
        </div>

        {quota?.atLimit && (
          <div className="mt-4 flex items-center gap-3.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-left">
            <TriangleAlert size={22} strokeWidth={1.7} className="shrink-0 text-amber-700" />
            <div>
              <b className="block text-[13.5px] font-bold text-fg">
                {t("Your monthly email allowance is used up")}
              </b>
              <span className="mt-0.5 block text-xs text-fg-2">
                {t("The copilot is ready and starts sending as soon as your allowance renews or you upgrade your plan.")}
              </span>
            </div>
          </div>
        )}

        {lastTest ? (
          <div className="mt-4 flex items-center gap-3.5 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3.5 text-left">
            <MailCheck size={22} strokeWidth={1.7} className="shrink-0 text-emerald-700" />
            <div>
              <b className="block text-[13.5px] font-bold text-fg">
                {t("Your test email is in your inbox")}
              </b>
              <span className="mt-0.5 block text-xs text-fg-2">
                {t(
                  "Sent to {email} on {date}: this is exactly what your prospects receive, variables filled in.",
                  {
                    email: lastTest.toEmail || email,
                    date: lastTest.createdAt
                      ? new Date(lastTest.createdAt).toLocaleDateString(
                          locale === "en" ? "en-US" : locale,
                          { day: "numeric", month: "short" },
                        )
                      : "",
                  },
                )}
              </span>
            </div>
          </div>
        ) : email && (
          <div className="mt-4 flex items-center gap-3.5 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3.5 text-left">
            <Inbox size={22} strokeWidth={1.7} className="shrink-0 text-emerald-700" />
            <div>
              <b className="block text-[13.5px] font-bold text-fg">
                {t("Replies land in your own inbox")}
              </b>
              <span className="mt-0.5 block text-xs text-fg-2">
                {t("{email}. The copilot starts the conversation; answering is up to you.", {
                  email,
                })}
              </span>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={departureHref}
            data-tour="tour-launched-departure-btn"
            className="btn-cta flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
          >
            <Users size={16} />
            {t("View Departure")}
          </Link>
          <Link
            href="/dashboard"
            className="rounded-lg border border-line bg-surface px-5 py-2.5 text-sm font-medium text-fg-2 transition-colors hover:bg-subtle"
          >
            {t("Back to Overview")}
          </Link>
        </div>
      </div>

      <div className="mx-auto mt-4 flex max-w-[860px] flex-wrap items-center gap-3 rounded-xl border border-line bg-surface px-5 py-3.5 text-sm text-fg-2">
        <Bell size={20} strokeWidth={1.6} className="shrink-0 text-primary" />
        <span className="flex-1 min-w-[200px]">
          {t("You can pause, edit or stop this copilot at any time from Copilots. Nothing is locked in.")}
        </span>
        <Link
          href="/dashboard/copilots"
          className="font-medium text-primary underline underline-offset-2"
        >
          {t("Go to Copilots")}
        </Link>
      </div>
    </>
  );
}

export default function CopilotLaunchedPage() {
  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 xl:px-8 py-4 sm:py-5">
      <Suspense fallback={null}>
        <LaunchedContent />
      </Suspense>
    </div>
  );
}
