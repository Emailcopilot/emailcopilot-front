/** Copilot badge colors from the screen-specific Brandbook references in figma.md. */
export function getCopilotStatusAppearance(status: string) {
  switch (status.toLowerCase()) {
    case "draft":
      return {
        label: "Draft",
        badgeClass: "bg-[var(--chip-info-bg)] text-[var(--chip-neutral-fg)]",
        dotClassName: "bg-[var(--chip-neutral-fg)]",
      };
    case "running":
      return {
        label: "In Flight",
        badgeClass: "bg-[var(--chip-info-bg)] text-[var(--chip-info-fg)]",
        dotClassName: "bg-primary",
      };
    case "completed":
      return {
        label: "Completed",
        badgeClass: "bg-[var(--chip-success-bg)] text-[var(--chip-success-fg)]",
        dotClassName: "bg-success",
      };
    case "active":
      return {
        label: "Scheduled",
        badgeClass: "bg-[var(--chip-warning-bg)] text-[var(--chip-warning-fg)]",
        dotClassName: "bg-warning",
      };
    case "paused":
      return {
        label: "Paused",
        badgeClass: "bg-[var(--chip-error-bg)] text-[var(--chip-error-fg)]",
        dotClassName: "bg-error",
      };
    // The cached design contains conflicting Archived examples; retain its current colors.
    case "archived":
      return {
        label: "Archived",
        badgeClass: "bg-muted text-fg-subtle",
        dotClassName: "bg-gray-400",
      };
    default:
      return {
        label: status,
        badgeClass: "bg-muted text-fg-subtle",
        dotClassName: "bg-gray-400",
      };
  }
}
