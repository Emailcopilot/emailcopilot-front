"use client";

import { CheckCircle2, Gift, Loader2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";

interface TrialOfferCardProps {
  onStart: () => void;
  isStarting: boolean;
}

const TRIAL_FEATURES = [
  "1,200 emails per month",
  "3 Copilots",
  "3 email accounts",
  "No payment until you choose a plan",
];

/** Shown on Billing to users without a plan who have not used the trial yet. */
export default function TrialOfferCard({ onStart, isStarting }: TrialOfferCardProps) {
  const { t } = useI18n();

  return (
    <div className="mb-6 rounded-xl border border-primary/20 bg-primary-light p-6">
      <div className="flex flex-col gap-5 md:flex-row md:items-center">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
          <Gift size={22} className="text-primary" />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold text-fg">
            {t("Try Emailcopilot free for 1 month")}
          </h2>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
            {TRIAL_FEATURES.map((feature) => (
              <li key={feature} className="flex items-center gap-2">
                <CheckCircle2 size={16} className="shrink-0 fill-primary text-white" />
                <span className="text-sm text-fg-2">{t(feature)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-fg-muted">
            {t("After the month your Copilots pause. Nothing is charged automatically.")}
          </p>
        </div>

        <button
          type="button"
          onClick={onStart}
          disabled={isStarting}
          className="btn-cta flex w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-transparent px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-70 md:w-auto"
        >
          {isStarting && <Loader2 size={16} className="animate-spin" />}
          {isStarting ? t("Starting trial...") : t("Start free trial")}
        </button>
      </div>
    </div>
  );
}
