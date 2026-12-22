export type TourLocale = "en" | "fr" | "nl" | "de" | "es";

export type TourMode = "essentials" | "full";

export type TourKind = "req" | "opt" | "info";

export type TourScreen =
  | "dashboard"
  | "copilots"
  | "launched"
  | "departure"
  | "step1"
  | "step2"
  | "step3"
  | "step4"
  | "step5"
  | "step6";

export type TourWizardStep = 1 | 2 | 3 | 4 | 5 | 6;

export type TourPrepareAction =
  | "template-tabs-steps"
  | "template-tabs-variables"
  | "schedule-list-open"
  | "saved-audiences-open"
  | "saved-templates-open";

export type TourStepId =
  | "dash-sent"
  | "dash-replies"
  | "dash-reply-rate"
  | "dash-copilots-kpi"
  | "dash-performance"
  | "dash-copilots-card"
  | "dash-departure-card"
  | "dash-quick-start"
  | "launched-summary"
  | "launched-stats"
  | "launched-departure-btn"
  | "dep-table"
  | "dep-actions"
  | "dep-replies"
  | "copilots-create"
  | "copilots-workflow"
  | "step1-name"
  | "step1-desc"
  | "step1-goal"
  | "step1-summary"
  | "step1-continue"
  | "step2-oauth"
  | "step2-smtp"
  | "step2-why"
  | "step2-saved"
  | "step2-continue"
  | "step3-industry"
  | "step3-country"
  | "step3-city"
  | "step3-size"
  | "step3-saved"
  | "step3-continue"
  | "step4-name"
  | "step4-steps"
  | "step4-subject"
  | "step4-body"
  | "step4-variables"
  | "step4-test"
  | "step4-toast"
  | "step4-saved"
  | "step4-continue"
  | "step5-name"
  | "step5-limit"
  | "step5-days"
  | "step5-hours"
  | "step5-presets"
  | "step5-volume"
  | "step5-continue"
  | "step6-review"
  | "step6-actions"
  | "step6-relaunch";

export interface TourStepConfig {
  id: TourStepId;
  screen: TourScreen;
  wizardStep?: TourWizardStep;
  target: string;
  kind: TourKind;
  essential: boolean;
  onlyWhenLiveEdit?: boolean;
  prepare?: TourPrepareAction;
}

export interface TourStepCopy {
  title: string;
  body: string;
  anchor: string;
}

export interface TourLocaleUi {
  takeTour: string;
  essentials: string;
  fullTour: string;
  next: string;
  back: string;
  finish: string;
  restart: string;
  close: string;
  stepOf: (current: number, total: number) => string;
  beforeStart: string;
  results: string;
  after: string;
  wizardStep: (step: number) => string;
  kinds: Record<TourKind, string>;
  legend: Record<TourKind, string>;
}

export interface TourLocaleBundle {
  ui: TourLocaleUi;
  steps: Record<TourStepId, TourStepCopy>;
}

export interface TourKindTheme {
  highlight: string;
  halo: string;
  fg: string;
  btn: string;
  badgeBg: string;
  badgeFg: string;
}

export const KIND_THEME: Record<TourKind, TourKindTheme> = {
  req: {
    highlight: "var(--color-primary)",
    halo: "color-mix(in srgb, var(--color-primary) 22%, transparent)",
    fg: "var(--color-primary)",
    btn: "var(--color-primary)",
    badgeBg: "var(--color-primary-light)",
    badgeFg: "var(--color-primary)",
  },
  opt: {
    highlight: "var(--color-light)",
    halo: "color-mix(in srgb, var(--color-light) 22%, transparent)",
    fg: "var(--color-light)",
    btn: "var(--color-light)",
    badgeBg: "var(--color-primary-light)",
    badgeFg: "var(--color-light)",
  },
  info: {
    highlight: "var(--color-fg-soft)",
    halo: "color-mix(in srgb, var(--color-fg-soft) 20%, transparent)",
    fg: "var(--color-fg-muted)",
    btn: "var(--color-fg)",
    badgeBg: "var(--color-muted)",
    badgeFg: "var(--color-fg-muted)",
  },
};
