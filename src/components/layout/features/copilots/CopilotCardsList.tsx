import React from "react";
import { Copilot, OverallStatus } from "./CopilotTable";
import CopilotCard from "@/components/ui/copilots/CopilotCard";

export interface CardContent {
  badgeLabel: string;
  subtitle: string;
  buttonLabel: string;
  buttonEnabled: boolean;
}

/* ------------------------------------------------------------------ */
/* List                                                                 */
/* ------------------------------------------------------------------ */

export interface CopilotCardsListProps {
  copilots: Copilot[];
  computeStatus?: (copilot: Copilot) => OverallStatus;
  computeCardContent?: (copilot: Copilot, status: OverallStatus) => CardContent;
  onTakeOff?: (copilot: Copilot) => void;
  /** Called when menu actions require a refresh (e.g., delete, archive, status change). */
  onRefresh?: () => void;
  readOnly?: boolean;
  className?: string;
  /** Ids of the checked cards. When given together with onSelectionChange, each card gets a checkbox. */
  selectedIds?: Set<number>;
  onSelectionChange?: (ids: Set<number>) => void;
}

function CopilotCardsList({
  copilots = [],

  onTakeOff,
  onRefresh,
  readOnly = false,
  className = "",
  selectedIds,
  onSelectionChange,
}: CopilotCardsListProps) {
  const selectable = !!selectedIds && !!onSelectionChange && !readOnly;
  const toggle = (id: number) => {
    if (!selectedIds || !onSelectionChange) return;
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onSelectionChange(next);
  };
  const [menuCopilotId, setMenuCopilotId] = React.useState<number | null>(null);
  if (!copilots || copilots.length === 0) {
    return (
      <div className="w-full rounded-lg border border-line-subtle bg-surface">
        <div className="py-16 text-center text-sm text-fg-subtle">
          No copilots yet.
        </div>
      </div>
    );
  }

  return (
    <div
      className={`grid  grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${className}`}
    >
      {copilots.map((copilot) => (
        <CopilotCard
          key={copilot.id}
          copilot={copilot}
          onTakeOff={onTakeOff}
          onActionsClick={() =>
            setMenuCopilotId(menuCopilotId === copilot.id ? null : copilot.id)
          }
          showMenu={menuCopilotId === copilot.id}
          onMenuClose={() => setMenuCopilotId(null)}
          onRefresh={onRefresh || (() => {})}
          readOnly={readOnly}
          selected={selectable ? selectedIds.has(copilot.id) : undefined}
          onToggleSelect={selectable ? () => toggle(copilot.id) : undefined}
        />
      ))}
    </div>
  );
}

export default CopilotCardsList;
