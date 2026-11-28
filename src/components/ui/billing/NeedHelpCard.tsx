"use client";

import Link from "next/link";
import { ChevronRight, FileQuestion, Mail } from "lucide-react";
import { BILLING_SUPPORT_EMAIL } from "@/lib/billingFaq";
import { useI18n } from "@/lib/i18n";

export default function NeedHelpCard() {
  const { t } = useI18n();
  return (
    <div className="rounded-xl border border-line bg-surface p-6">
      <h2 className="text-lg font-bold text-fg">{t("Need help?")}</h2>
      <p className="mt-2 text-sm text-fg-muted">
        {t(
          "If you have any question about billing or your subscription we're here to help.",
        )}
      </p>

      <Link
        href="/dashboard/billing/faq"
        className="mt-5 flex w-full items-start gap-3 rounded-lg p-2 text-left transition-colors hover:bg-subtle"
      >
        <FileQuestion size={20} className="mt-0.5 shrink-0 text-fg-subtle" />
        <span className="flex-1">
          <span className="block text-sm font-bold text-fg">
            {t("Billing FAQ")}
          </span>
          <span className="block text-sm text-fg-muted">
            {t("Find answers to common billing questions.")}
          </span>
        </span>
        <ChevronRight
          size={18}
          className="shrink-0 self-center text-fg-subtle"
        />
      </Link>

      <hr className="my-5 border-line-subtle" />

      <div className="flex items-start gap-3 p-2">
        <Mail size={20} className="mt-0.5 shrink-0 text-fg-subtle" />
        <div>
          <p className="text-sm font-bold text-fg">{t("Contact support")}</p>
          <a
            href={`mailto:${BILLING_SUPPORT_EMAIL}`}
            className="text-sm text-primary transition-colors hover:text-primary-hover"
          >
            {BILLING_SUPPORT_EMAIL}
          </a>
        </div>
      </div>
    </div>
  );
}
