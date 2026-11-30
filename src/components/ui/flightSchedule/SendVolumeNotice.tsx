"use client";

import { TriangleAlert } from "lucide-react";
import { useBilling } from "@/lib/useBilling";
import { emailQuota } from "@/lib/limits";
import { useI18n } from "@/lib/i18n";

/** Above this many new emails per day per mailbox, cold email starts landing in spam. */
export const SAFE_DAILY_LIMIT = 50;

/** Default daily limit for new copilots and new flight schedules. */
export const DEFAULT_DAILY_LIMIT = 30;

type Props = {
  sendLimitActive: boolean;
  sendLimit: number | null | undefined;
  activeDays: number[] | null | undefined;
  className?: string;
};

/**
 * Warnings for a sending schedule (warn only, never block):
 * - unlimited sending, or a daily limit above the safe range → spam/block risk
 * - estimated monthly volume above what is left of the plan's allowance
 */
export default function SendVolumeNotice({
  sendLimitActive,
  sendLimit,
  activeDays,
  className = "",
}: Props) {
  const { t, locale } = useI18n();
  const { limits } = useBilling();
  const quota = emailQuota(limits);

  const notices: { title: string; body: string }[] = [];

  if (!sendLimitActive) {
    notices.push({
      title: t("Unlimited sending"),
      body: t(
        "Your copilot sends as many emails as possible each day. Above about {n} cold emails per day per mailbox, the chance of landing in spam or being blocked by your email provider goes up. We recommend 20–50 per day.",
        { n: SAFE_DAILY_LIMIT },
      ),
    });
  } else if ((sendLimit ?? 0) > SAFE_DAILY_LIMIT) {
    notices.push({
      title: t("Above the recommended {n} per day", { n: SAFE_DAILY_LIMIT }),
      body: t(
        "Sending more than {n} cold emails per day from one mailbox increases the chance of landing in spam or being blocked by your email provider.",
        { n: SAFE_DAILY_LIMIT },
      ),
    });
  }

  // Same formula as the schedule sidebar: daily limit × active days × 4 weeks.
  const estMonthly =
    sendLimitActive && sendLimit
      ? sendLimit * (activeDays?.length ?? 0) * 4
      : null;
  if (quota && !quota.atLimit && estMonthly != null && estMonthly > quota.remaining) {
    notices.push({
      title: t("More than your plan has left"),
      body: t(
        "This schedule sends about {volume} emails a month, but your plan has {remaining} left this month. Sending pauses when the allowance runs out.",
        {
          volume: estMonthly.toLocaleString(locale),
          remaining: quota.remaining.toLocaleString(locale),
        },
      ),
    });
  }

  if (notices.length === 0) return null;

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {notices.map((n) => (
        <div
          key={n.title}
          className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-left"
        >
          <TriangleAlert
            size={18}
            strokeWidth={1.8}
            className="mt-0.5 shrink-0 text-amber-700"
          />
          <div>
            <b className="block text-[13px] font-bold text-fg">{n.title}</b>
            <span className="mt-0.5 block text-xs leading-relaxed text-fg-2">
              {n.body}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
