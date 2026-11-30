"use client";

import { Compass } from "lucide-react";
import { useTour } from "./TourProvider";

export function TourTriggerButton({
  fromBeginning = false,
  className,
}: {
  fromBeginning?: boolean;
  className?: string;
}) {
  const { canUseTour, startTour, translations } = useTour();

  if (!canUseTour) return null;

  return (
    <button
      type="button"
      onClick={() => startTour({ fromBeginning })}
      className={
        className ??
        "flex shrink-0 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-xs sm:text-sm font-medium text-fg-2 hover:bg-muted transition-colors"
      }
    >
      <Compass size={15} className="text-primary" />
      <span>{translations.ui.takeTour}</span>
    </button>
  );
}
