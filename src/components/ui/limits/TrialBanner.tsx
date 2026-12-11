"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Gift, X } from "lucide-react";
import { formatBillingDate } from "@/lib/helpers";
import { useBilling } from "@/lib/useBilling";
import { useI18n } from "@/lib/i18n";

/**
 * Dashboard-wide notice while the free trial runs: days left and a way to pick
 * a paid plan before the Copilots pause. Turns amber in the last 3 days.
 */
export default function TrialBanner() {
  const pathname = usePathname();
  const { t, locale } = useI18n();
  const { isTrial, trialEndsAt, trialDaysLeft } = useBilling();
  const [dismissed, setDismissed] = useState(false);

  // Billing shows the trial in its own card.
  if (!isTrial || dismissed || pathname.startsWith("/dashboard/billing")) {
    return null;
  }

  const days = trialDaysLeft ?? 0;
  const urgent = days <= 3;
  const vars = {
    days,
    date: formatBillingDate(trialEndsAt, locale === "en" ? "en-US" : locale),
  };

  return (
    <div className="px-4 pt-4 sm:px-6 xl:px-8">
      <div
        role="status"
        className={`flex flex-wrap items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
          urgent
            ? "border-amber-200 bg-amber-50 text-amber-700"
            : "border-primary/20 bg-primary-light text-fg-2"
        }`}
      >
        <Gift size={16} className={`shrink-0 ${urgent ? "" : "text-primary"}`} />

        <p className="min-w-0 flex-1">
          {days <= 1
            ? t("Free trial: last day (until {date}). Your Copilots pause when it ends.", vars)
            : t(
                "Free trial: {days} days left (until {date}). Your Copilots pause when it ends.",
                vars,
              )}
        </p>

        <Link
          href="/dashboard/billing?upgrade=trial"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-surface px-3 py-1.5 text-xs font-semibold text-fg border border-line hover:bg-subtle transition-colors"
        >
          {t("Choose a plan")} <ArrowRight size={13} />
        </Link>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label={t("Dismiss")}
          className="shrink-0 rounded-md p-1 opacity-60 transition-opacity hover:opacity-100"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
