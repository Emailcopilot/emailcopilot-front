import type { TourMode, TourStepConfig } from "./tour-types";

export const COPILOT_TOUR_STEPS: TourStepConfig[] = [
  // BEFORE YOU START — Dashboard (dash)
  {
    id: "copilots-create",
    screen: "dash",
    target: "copilots-create",
    kind: "req",
    essential: true,
  },
  {
    id: "copilots-workflow",
    screen: "dash",
    target: "copilots-workflow",
    kind: "info",
    essential: false,
  },

  // STEP 1 — Setup (setup)
  {
    id: "step1-name",
    screen: "setup",
    wizardStep: 1,
    target: "tour-step1-name",
    kind: "req",
    essential: true,
  },
  {
    id: "step1-desc",
    screen: "setup",
    wizardStep: 1,
    target: "tour-step1-desc",
    kind: "opt",
    essential: false,
  },
  {
    id: "step1-goal",
    screen: "setup",
    wizardStep: 1,
    target: "tour-step1-goal",
    kind: "opt",
    essential: false,
  },
  {
    id: "step1-summary",
    screen: "setup",
    wizardStep: 1,
    target: "tour-step1-summary",
    kind: "info",
    essential: false,
  },
  {
    id: "step1-continue",
    screen: "setup",
    wizardStep: 1,
    target: "tour-steps-continue",
    kind: "req",
    essential: true,
  },

  // STEP 2 — Email Accounts (email)
  {
    id: "step2-oauth",
    screen: "email",
    wizardStep: 2,
    target: "tour-step2-oauth",
    kind: "req",
    essential: true,
  },
  {
    id: "step2-smtp",
    screen: "email",
    wizardStep: 2,
    target: "tour-step2-smtp",
    kind: "opt",
    essential: true,
  },
  {
    id: "step2-why",
    screen: "email",
    wizardStep: 2,
    target: "tour-step2-why",
    kind: "info",
    essential: true,
  },
  {
    id: "step2-saved",
    screen: "email",
    wizardStep: 2,
    target: "tour-step2-saved",
    kind: "info",
    essential: false,
  },
  {
    id: "step2-continue",
    screen: "email",
    wizardStep: 2,
    target: "tour-steps-continue",
    kind: "req",
    essential: false,
  },

  // STEP 3 — Target Audience (aud)
  {
    id: "step3-industry",
    screen: "aud",
    wizardStep: 3,
    target: "tour-step3-industry",
    kind: "req",
    essential: true,
  },
  {
    id: "step3-country",
    screen: "aud",
    wizardStep: 3,
    target: "tour-step3-country",
    kind: "req",
    essential: true,
  },
  {
    id: "step3-city",
    screen: "aud",
    wizardStep: 3,
    target: "tour-step3-city",
    kind: "opt",
    essential: false,
  },
  {
    id: "step3-size",
    screen: "aud",
    wizardStep: 3,
    target: "tour-step3-size",
    kind: "info",
    essential: true,
  },
  {
    id: "step3-saved",
    screen: "aud",
    wizardStep: 3,
    target: "tour-step3-saved",
    kind: "info",
    essential: true,
  },
  {
    id: "step3-continue",
    screen: "aud",
    wizardStep: 3,
    target: "tour-steps-continue",
    kind: "req",
    essential: false,
  },

  // STEP 4 — Email Template (tpl)
  {
    id: "step4-name",
    screen: "tpl",
    wizardStep: 4,
    target: "tour-step4-name",
    kind: "req",
    essential: false,
  },
  {
    id: "step4-steps",
    screen: "tpl",
    wizardStep: 4,
    target: "tour-step4-left",
    kind: "req",
    essential: true,
    prepare: "template-tabs-steps",
  },
  {
    id: "step4-subject",
    screen: "tpl",
    wizardStep: 4,
    target: "tour-step4-subject",
    kind: "req",
    essential: false,
  },
  {
    id: "step4-body",
    screen: "tpl",
    wizardStep: 4,
    target: "tour-step4-body",
    kind: "req",
    essential: false,
    prepare: "template-tabs-steps",
  },
  {
    id: "step4-variables",
    screen: "tpl",
    wizardStep: 4,
    target: "tour-step4-left",
    kind: "req",
    essential: true,
    prepare: "template-tabs-variables",
  },
  {
    id: "step4-test",
    screen: "tpl",
    wizardStep: 4,
    target: "tour-step4-test",
    kind: "opt",
    essential: true,
  },
  {
    id: "step4-toast",
    screen: "tpl",
    wizardStep: 4,
    target: "tour-step4-toast",
    kind: "opt",
    essential: false,
  },
  {
    id: "step4-saved",
    screen: "tpl",
    wizardStep: 4,
    target: "tour-step4-saved",
    kind: "info",
    essential: true,
  },
  {
    id: "step4-continue",
    screen: "tpl",
    wizardStep: 4,
    target: "tour-steps-continue",
    kind: "req",
    essential: false,
  },

  // STEP 5 — Flight Schedule (sched)
  {
    id: "step5-name",
    screen: "sched",
    wizardStep: 5,
    target: "tour-step5-name",
    kind: "req",
    essential: true,
  },
  {
    id: "step5-limit",
    screen: "sched",
    wizardStep: 5,
    target: "tour-step5-limit",
    kind: "req",
    essential: true,
  },
  {
    id: "step5-days",
    screen: "sched",
    wizardStep: 5,
    target: "tour-step5-days",
    kind: "opt",
    essential: false,
  },
  {
    id: "step5-hours",
    screen: "sched",
    wizardStep: 5,
    target: "tour-step5-hours",
    kind: "opt",
    essential: false,
  },
  {
    id: "step5-presets",
    screen: "sched",
    wizardStep: 5,
    target: "tour-step5-saved",
    kind: "info",
    essential: true,
    prepare: "schedule-list-open",
  },
  {
    id: "step5-volume",
    screen: "sched",
    wizardStep: 5,
    target: "tour-step5-volume",
    kind: "info",
    essential: false,
  },
  {
    id: "step5-continue",
    screen: "sched",
    wizardStep: 5,
    target: "tour-steps-continue",
    kind: "req",
    essential: false,
  },

  // STEP 6 — Take-off (off)
  {
    id: "step6-review",
    screen: "off",
    wizardStep: 6,
    target: "tour-step6-review",
    kind: "info",
    essential: true,
  },
  {
    id: "step6-actions",
    screen: "off",
    wizardStep: 6,
    target: "tour-step6-actions",
    kind: "req",
    essential: true,
  },

  // AFTER LAUNCH — Live (live)
  {
    id: "live-done",
    screen: "live",
    target: "tour-live-done",
    kind: "info",
    essential: true,
  },
  {
    id: "live-test-copy",
    screen: "live",
    target: "tour-live-test-copy",
    kind: "opt",
    essential: false,
  },

  // DEPARTURE PAGE (dep)
  {
    id: "dep-table",
    screen: "dep",
    target: "tour-dep-table",
    kind: "info",
    essential: true,
  },
  {
    id: "dep-actions-menu",
    screen: "dep",
    target: "tour-dep-actions-menu",
    kind: "opt",
    essential: true,
  },
  {
    id: "dep-replies",
    screen: "dep",
    target: "tour-dep-replies",
    kind: "info",
    essential: true,
  },

  // DASHBOARD OVERVIEW — Post-launch (dash2)
  {
    id: "dash2-emails-sent",
    screen: "dash2",
    target: "tour-dash2-emails-sent",
    kind: "info",
    essential: true,
  },
  {
    id: "dash2-replies",
    screen: "dash2",
    target: "tour-dash2-replies",
    kind: "info",
    essential: false,
  },
  {
    id: "dash2-reply-rate",
    screen: "dash2",
    target: "tour-dash2-reply-rate",
    kind: "info",
    essential: false,
  },
  {
    id: "dash2-copilots",
    screen: "dash2",
    target: "tour-dash2-copilots",
    kind: "info",
    essential: false,
  },
  {
    id: "dash2-performance",
    screen: "dash2",
    target: "tour-dash2-performance",
    kind: "info",
    essential: false,
  },
  {
    id: "dash2-w-cop",
    screen: "dash2",
    target: "tour-dash2-w-cop",
    kind: "info",
    essential: false,
  },
  {
    id: "dash2-w-dep",
    screen: "dash2",
    target: "tour-dash2-w-dep",
    kind: "info",
    essential: false,
  },
  {
    id: "dash2-quick-start",
    screen: "dash2",
    target: "tour-dash2-quick-start",
    kind: "info",
    essential: true,
  },
  {
    id: "dash2-plan",
    screen: "dash2",
    target: "tour-dash2-plan",
    kind: "info",
    essential: false,
  },

  // RELAUNCH / EDIT LIVE (relaunch)
  {
    id: "relaunch-note",
    screen: "relaunch",
    target: "tour-relaunch-note",
    kind: "info",
    essential: true,
  },
  {
    id: "relaunch-btn",
    screen: "relaunch",
    target: "tour-relaunch-btn",
    kind: "req",
    essential: true,
  },
];

export function getVisibleTourSteps(
  mode: TourMode,
  options: { includeLiveEdit?: boolean } = {},
): TourStepConfig[] {
  const { includeLiveEdit = true } = options;
  return COPILOT_TOUR_STEPS.filter((step) => {
    if (step.onlyWhenLiveEdit && !includeLiveEdit) return false;
    if (mode === "essentials" && !step.essential) return false;
    return true;
  });
}

/**
 * Mirrors the HTML tour's mode-switch mapping: stays on the same stop if it is
 * visible in the target mode, otherwise moves to the nearest preceding visible stop.
 */
export function resolveStepIndexAfterModeChange(
  nextSteps: readonly TourStepConfig[],
  currentStep: TourStepConfig | undefined,
): number {
  if (!currentStep || nextSteps.length === 0) return 0;
  const direct = nextSteps.findIndex((s) => s.id === currentStep.id);
  if (direct >= 0) return direct;

  const currentGlobalIndex = COPILOT_TOUR_STEPS.findIndex(
    (s) => s.id === currentStep.id,
  );
  let fallback = 0;
  nextSteps.forEach((step, idx) => {
    const globalIdx = COPILOT_TOUR_STEPS.findIndex((s) => s.id === step.id);
    if (globalIdx <= currentGlobalIndex) {
      fallback = idx;
    }
  });
  return fallback;
}