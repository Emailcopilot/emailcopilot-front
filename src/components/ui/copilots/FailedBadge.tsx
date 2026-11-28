"use client";

import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n";

/** Small red "X failed" badge that links to the failed leads in Departure. */
export default function FailedBadge({
  count,
  copilotId,
  copilotName,
}: {
  count: number;
  copilotId: number;
  copilotName: string;
}) {
  const { t } = useI18n();
  if (!count) return null;
  return (
    <Link
      href={`/dashboard/departure?copilotId=${copilotId}&name=${encodeURIComponent(copilotName)}&status=failed`}
      onClick={(e) => e.stopPropagation()}
      title={t("View failed emails in Departure")}
      className="inline-flex items-center gap-1 rounded-md bg-red-50 px-1.5 py-0.5 text-[11px] font-semibold text-red-700 ring-1 ring-red-200 transition-colors hover:bg-red-100"
    >
      <AlertCircle size={11} className="shrink-0" />
      {t("{count} failed", { count })}
    </Link>
  );
}
