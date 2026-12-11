"use client";

import { Gift } from "lucide-react";
import type { LimitsResponse } from "@/lib/types";
import { formatBillingDate } from "@/lib/helpers";
import { emailQuota } from "@/lib/limits";
import { useI18n } from "@/lib/i18n";
import ProgressBar from "../ProgressBar";

interface TrialPlanCardProps {
  limits: LimitsResponse | null;
  endsAt: string | null;
  daysLeft: number | null;
  onChoosePlan: () => void;
}

/** Billing's "current plan" view while the free trial runs. */
export default function TrialPlanCard({
  limits,
  endsAt,
  daysLeft,
  onChoosePlan,
}: TrialPlanCardProps) {
  const { t, locale } = useI18n();
  const quota = emailQuota(limits);
  const endLabel = formatBillingDate(endsAt, locale === "en" ? "en-US" : locale);
  const copilots = limits?.hasActivePlan ? limits.limits.copilots : null;
  // PlanLimits has no email-account max in its type; used + remaining is it.
  const accounts = limits?.hasActivePlan
    ? limits.usage.emailAccountsCount + limits.usage.emailAccountsRemaining
    : null;

  return (
    <div className="rounded-xl border border-line bg-surface p-6">
      <h2 className="text-lg font-bold text-fg">{t("Current Plan")}</h2>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="flex flex-col">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary/5">
              <Gift size={22} className="text-primary" />
            </div>
            <div>
              <p className="text-base font-bold text-fg">{t("Free trial")}</p>
              <p className="text-sm text-fg-muted">
                {daysLeft === 1
                  ? t("1 day left")
                  : t("{days} days left", { days: daysLeft ?? 0 })}
                {endsAt ? ` · ${t("ends on {date}", { date: endLabel })}` : ""}
              </p>
            </div>
          </div>

          <ul className="mt-5 space-y-2 text-sm text-fg-2">
            {copilots != null && (
              <li>{t("{count} Copilots", { count: copilots })}</li>
            )}
            {accounts != null && (
              <li>{t("{count} email accounts", { count: accounts })}</li>
            )}
          </ul>

          <p className="mt-5 text-sm text-fg-muted">
            {t(
              "When the trial ends your Copilots pause and nothing is charged. Choose a plan to keep sending.",
            )}
          </p>

          <div className="mt-6">
            <button
              type="button"
              onClick={onChoosePlan}
              className="btn-cta w-full rounded-lg border border-transparent px-4 py-2.5 text-sm font-semibold text-white sm:w-auto sm:px-6"
            >
              {t("Choose a plan")}
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-line p-5">
          <p className="text-sm font-bold text-fg">{t("Email credits usage")}</p>
          <p className="mt-3 text-2xl font-bold text-primary">
            {quota?.used ?? 0}{" "}
            <span className="text-fg">/ {quota?.max ?? 0}</span>
          </p>
          <p className="text-xs text-fg-muted">{t("Emails used")}</p>
          <div className="mt-4">
            <ProgressBar percent={quota?.percent ?? 0} />
            <p className="mt-2 text-right text-xs text-fg-muted">
              {t("{percent} % used", { percent: Math.round(quota?.percent ?? 0) })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
