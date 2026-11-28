"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Rocket } from "lucide-react";
import type { Plan, PlanId } from "@/lib/useBilling";
import {
  formatPlanFeature,
  handlePlanNameChange,
  maxAnnualDiscountPercent,
  planAnnualPrice,
  planTagline,
} from "@/lib/helpers";
import { useI18n } from "@/lib/i18n";

type Interval = "month" | "year";

interface LimitUpgradeDialogProps {
  open: boolean;
  title: string;
  description: ReactNode;
  currentPlanId: PlanId | null;
  /** Plans above the current one, cheapest first. */
  tiers: Plan[];
  /** Query param handed to billing so the plan selector opens. */
  reason: string;
  /** Feature to highlight on each tier, e.g. "copilot" or "email". */
  featureKeyword: string;
  /** Shown instead of the tier list when there is nothing to upgrade to. */
  emptyTiersMessage: string;
  onClose: () => void;
}

function planFeature(plan: Plan, keyword: string): string | null {
  const feature = plan.features.find((item) =>
    item.toLowerCase().includes(keyword.toLowerCase()),
  );
  return feature ? formatPlanFeature(feature) : null;
}

/** Compact plan-upgrade dialog shared by every limit surface. */
export default function LimitUpgradeDialog({
  open,
  title,
  description,
  currentPlanId,
  tiers,
  reason,
  featureKeyword,
  emptyTiersMessage,
  onClose,
}: LimitUpgradeDialogProps) {
  const { t } = useI18n();
  const [interval, setInterval] = useState<Interval>("month");

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const canUpgrade = tiers.length > 0;
  const annualDiscount = maxAnnualDiscountPercent(tiers);

  return (
    <>
      <div
        className="fixed inset-0 z-100 bg-black/40"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="limit-dialog-title"
        className="fixed left-1/2 top-1/2 z-120 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl bg-surface shadow-2xl"
      >
        <div className="px-6 pt-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Rocket size={18} />
            </div>
            <div>
              <h2
                id="limit-dialog-title"
                className="text-lg font-bold text-fg"
              >
                {title}
              </h2>
              <div className="mt-1 text-sm text-fg-muted">{description}</div>
            </div>
          </div>

          {canUpgrade && (
            <div className="mt-5 inline-flex rounded-lg bg-muted p-1">
              {(["month", "year"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setInterval(option)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    interval === option
                      ? "bg-surface text-fg shadow-sm"
                      : "text-fg-muted hover:text-fg-2"
                  }`}
                >
                  {option === "month"
                    ? t("Monthly")
                    : annualDiscount > 0
                      ? t("Yearly (save up to {percent}%)", {
                          percent: annualDiscount,
                        })
                      : t("Yearly")}
                </button>
              ))}
            </div>
          )}
        </div>

        <ul className="mt-4 max-h-64 space-y-2 overflow-y-auto px-6">
          {!canUpgrade && (
            <li className="rounded-xl border border-line px-4 py-3 text-sm text-fg-muted">
              {emptyTiersMessage}
            </li>
          )}
          {tiers.map((plan) => {
            const price =
              interval === "month" ? plan.price : planAnnualPrice(plan);
            const feature = planFeature(plan, featureKeyword);

            return (
              <li
                key={plan.id}
                className="flex items-start justify-between gap-4 rounded-xl border border-line px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-fg">
                    {handlePlanNameChange(plan.name)}
                  </p>
                  <p className="text-xs text-fg-muted">
                    {t(planTagline(plan.id))}
                  </p>
                  {feature && (
                    <p className="mt-1 text-xs font-medium text-primary">
                      {t(feature)}
                    </p>
                  )}
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-base font-bold text-fg">
                    €{Math.round(price)}
                  </p>
                  <p className="text-[11px] text-fg-subtle">
                    {interval === "month" ? t("/ month") : t("/ year")}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-line-subtle px-6 py-4">
          {canUpgrade ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="text-sm font-medium text-fg-muted transition-colors hover:text-fg"
              >
                {t("Maybe later")}
              </button>
              <Link
                href={`/dashboard/billing?upgrade=${reason}`}
                onClick={onClose}
                className="btn-cta inline-flex items-center gap-2 rounded-lg border border-transparent px-4 py-2.5 text-sm font-semibold text-white"
              >
                {t("Go to Billing")} <ArrowRight size={15} />
              </Link>
            </>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="btn-cta ml-auto rounded-lg border border-transparent px-4 py-2.5 text-sm font-semibold text-white"
            >
              {t("Got it")}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
