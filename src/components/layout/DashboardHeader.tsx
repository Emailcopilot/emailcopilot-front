"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Plus, type LucideIcon } from "lucide-react";
import { useI18n } from "@/lib/i18n";

interface DashboardHeaderProps {
  title: string;
  description?: ReactNode;
  actionLabel: string;
  mobileActionLabel?: string;
  actionHref?: string;
  actionIcon?: LucideIcon;
  actionVariant?: "primary" | "outline";
  actionDataTour?: string;
  /** Marks the action as a real creation button: clicking it leaves demo mode. */
  actionDemoExit?: boolean;
  secondaryAction?: ReactNode;
  onAction?: () => void;
  showAction?: boolean;
}

export default function DashboardHeader({
  title,
  description,
  actionLabel,
  mobileActionLabel = "Add",
  showAction = true,
  actionHref,
  actionIcon: ActionIcon = Plus,
  actionVariant = "primary",
  actionDataTour,
  actionDemoExit = false,
  secondaryAction,

  onAction,
}: DashboardHeaderProps) {
  const { t } = useI18n();
  // The primary variant floats above the content on mobile; the outline variant is a
  // secondary affordance and stays inline in the header at every size.
  const actionClassName =
    actionVariant === "outline"
      ? "flex shrink-0 items-center gap-2 rounded-lg border border-line bg-surface px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-fg hover:bg-subtle transition-colors"
      : "flex shrink-0 fixed right-6 bottom-6 md:static items-center gap-2 btn-cta z-41 text-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-medium hover:bg-gray-700 transition-colors";

  const actionContent = (
    <>
      <ActionIcon size={18} />

      {/* Large */}
      <span className="text-[10px] lg:text-sm">{t(actionLabel)}</span>
    </>
  );

  return (
    <div className="flex items-center justify-between gap-4 mb-8">
      {/* Title */}
      <div className="min-w-0">
        <h1 className="text-xl sm:text-2xl font-bold text-fg truncate">
          {t(title)}
        </h1>

        {description && (
          <p className="text-fg-muted text-xs sm:text-sm mt-1 line-clamp-2">
            {typeof description === "string" ? t(description) : description}
          </p>
        )}
      </div>

      {(secondaryAction || showAction) && (
        <div className="flex items-center gap-2 shrink-0">
          {secondaryAction}
          {showAction &&
            (actionHref ? (
              <Link
                href={actionHref}
                onClick={onAction}
                data-tour={actionDataTour}
                data-demo-exit={actionDemoExit ? "true" : undefined}
                className={actionClassName}
              >
                {actionContent}
              </Link>
            ) : (
              <button
                onClick={onAction}
                data-tour={actionDataTour}
                data-demo-exit={actionDemoExit ? "true" : undefined}
                className={actionClassName}
              >
                {actionContent}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
