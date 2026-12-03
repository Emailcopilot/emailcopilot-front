"use client";

import { AccountStatus, EmailAccount } from "@/lib/types";
import { getRepliesTracking, isCustomSmtp } from "@/lib/emailAccountHealth";
import { TriangleAlert, CircleAlert } from "lucide-react";
import { useI18n } from "@/lib/i18n";

function EmailAccountStatus({ status }: { status: AccountStatus }) {
  const { t } = useI18n();
  const handleStatusChange = (newStatus: AccountStatus) => {
    switch (newStatus) {
      case "active":
        return { bg: "bg-[var(--chip-success-bg)] text-[var(--chip-success-fg)]", label: "Verified" };

      case "inactive":
        return { bg: "bg-[var(--chip-warning-bg)] text-[var(--chip-warning-fg)]", label: "Unverified" };

      case "error":
        return { bg: "bg-[var(--chip-error-bg)] text-[var(--chip-error-fg)]", label: "Error" };
      default:
        return { bg: "bg-blue-50 text-blue-600", label: "Unknown" };
    }
  };

  return (
    <span
      className={`inline-block rounded-md px-3 py-2 text-[12px] capitalize font-medium ${
        handleStatusChange(status).bg
      }`}
    >
      {t(handleStatusChange(status).label)}
    </span>
  );
}

/** Small warning under the status badge when replies aren't tracked. */
export function RepliesTrackingNote({ account }: { account: EmailAccount }) {
  const { t } = useI18n();
  const state = getRepliesTracking(account);
  if (state === "ok") return null;

  if (state === "error") {
    return (
      <span
        className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--chip-error-fg)]"
        title={account.lastImapError || t("Could not log in to IMAP.")}
      >
        <CircleAlert size={12} className="shrink-0" />
        {t("Replies: IMAP error")}
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--chip-warning-fg)]"
      title={
        isCustomSmtp(account)
          ? t(
              "Sending works, but replies aren't counted. Add your IMAP settings via Edit.",
            )
          : t(
              "Sending works, but replies aren't counted. Click Verify, or reconnect the account if that doesn't help.",
            )
      }
    >
      <TriangleAlert size={12} className="shrink-0" />
      {t("Replies not tracked")}
    </span>
  );
}

export default EmailAccountStatus;
