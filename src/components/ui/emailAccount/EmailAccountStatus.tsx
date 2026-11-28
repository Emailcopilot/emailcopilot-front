"use client";

import { AccountStatus } from "@/lib/types";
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

export default EmailAccountStatus;
