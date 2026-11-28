"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import type { CopilotSendStats } from "@/lib/useSendFailures";

/** Red banner on the Overview when emails of active copilots failed to send. */
export default function SendFailuresBanner({
  withFailures,
  totalFailed,
}: {
  withFailures: CopilotSendStats[];
  totalFailed: number;
}) {
  const { t } = useI18n();
  if (totalFailed <= 0) return null;

  return (
    <div
      role="alert"
      className="mb-6 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
          <AlertTriangle size={16} />
        </span>
        <div>
          <p className="text-sm font-semibold text-red-700">
            {totalFailed === 1
              ? t("1 email failed to send")
              : t("{count} emails failed to send", { count: totalFailed })}
          </p>
          <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-red-700/80">
            {withFailures.map((s) => (
              <Link
                key={s.copilotId}
                href={`/dashboard/departure?copilotId=${s.copilotId}&name=${encodeURIComponent(s.copilotName)}&status=failed`}
                className="underline-offset-2 hover:underline"
              >
                {s.copilotName}: {s.failed}
              </Link>
            ))}
          </p>
        </div>
      </div>
      <Link
        href="/dashboard/departure?status=failed"
        className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-red-200 bg-surface px-3 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 sm:self-auto"
      >
        {t("View in Departure")} <ArrowRight size={13} />
      </Link>
    </div>
  );
}
