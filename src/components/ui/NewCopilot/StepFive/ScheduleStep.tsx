"use client";

import { useState, useEffect, useRef } from "react";
import StepsActions from "../StepsActions";
import { useCopilotStore } from "@/store/copilotStore";
import { Clock, Minus, Plus, ChevronDown, CircleAlert } from "lucide-react";
import { flightSchedulesApi } from "@/lib/api";
import {
  baseScheduleName,
  getBrowserTimeZone,
  getStoredDefaultTimeZone,
  isValidTimeZone,
  nextScheduleCopyName,
  saveStoredDefaultTimeZone,
} from "@/lib/helpers";
import { toast } from "sonner";
import TimeZoneSelect from "@/components/ui/TimeZoneSelect";
import ScheduleList from "./ScheduleList";
import SavedListSection from "../SavedListSection";
import type { Schedule } from "@/components/ui/flightSchedule/FlightScheduleCard";
import { formatAllDayAvailability } from "@/lib/sending-schedule";
import { useI18n } from "@/lib/i18n";
import { useUser } from "@clerk/nextjs";
import { useDemoMode } from "@/lib/demo/demo-mode";
import { useTour } from "@/components/tour";

const DAYS = [
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
  { value: 7, label: "Sun" },
] as const;

const DEFAULT_TIMEZONE = "Europe/Brussels";

const HOURS = Array.from({ length: 24 }, (_, i) => {
  const hour = i.toString().padStart(2, "0");
  return `${hour}:00`;
});

/** The schedule fields that determine whether the form was modified. */
type ScheduleFields = {
  name: string;
  sendLimit: number | null;
  sendLimitActive: boolean;
  activeDays: number[];
  sendingHours: { start: string; end: string };
  sendingHoursActive: boolean;
  timezone: string;
};

function pickFields(s: Partial<ScheduleFields>): ScheduleFields {
  return {
    name: s.name ?? "",
    sendLimit: s.sendLimit ?? null,
    sendLimitActive: s.sendLimitActive ?? false,
    activeDays: [...(s.activeDays ?? [])].sort((a, b) => a - b),
    sendingHours: {
      start: s.sendingHours?.start ?? "08:00",
      end: s.sendingHours?.end ?? "17:00",
    },
    sendingHoursActive: s.sendingHoursActive ?? false,
    timezone: s.timezone ?? DEFAULT_TIMEZONE,
  };
}

export default function ScheduleStep() {
  const {
    copilotData,
    updateCopilotData,
    updateFlightSchedule,
    setStep,
    persistDraft,
  } = useCopilotStore();

  const schedule = copilotData.flightSchedule;
  const selectedId = copilotData.flightScheduleId;
  const { user, isLoaded } = useUser();

  const [loading, setLoading] = useState(false);
  const { t } = useI18n();
  // Saved schedules for the collapsible list below the form.
  const [savedSchedules, setSavedSchedules] = useState<Schedule[]>([]);
  const [schedulesLoading, setSchedulesLoading] = useState(true);
  const [scheduleSearch, setScheduleSearch] = useState("");
  const [saveAsDefault, setSaveAsDefault] = useState(true);
  const { isDemo } = useDemoMode();
  const { prepareAction } = useTour();
  // Open by default when nothing is linked yet (edit mode hydrates later).
  const [listOpen, setListOpen] = useState(!copilotData.flightScheduleId);
  useEffect(() => {
    flightSchedulesApi
      .getAll()
      .then((res) => setSavedSchedules(res.data ?? []))
      .catch(() => toast.error(t("Failed to load flight schedules.")))
      .finally(() => setSchedulesLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const filteredSchedules = savedSchedules.filter((s) =>
    (s.name ?? "").toLowerCase().includes(scheduleSearch.trim().toLowerCase()),
  );

  useEffect(() => {
    if (prepareAction === "schedule-list-open") {
      setListOpen(true);
    }
  }, [prepareAction]);

  // A brand-new (unlinked) schedule starts on the visitor's own zone instead
  // of the hardcoded default, so the picker opens where the user actually is.
  const preselectedTimeZone = useRef(false);
  useEffect(() => {
    if (!isLoaded || preselectedTimeZone.current) return;
    preselectedTimeZone.current = true;
    if (selectedId || isDemo) return;

    const current = schedule.timezone;
    if (current !== DEFAULT_TIMEZONE && isValidTimeZone(current)) return;

    updateFlightSchedule({
      timezone: getStoredDefaultTimeZone(user?.id) ?? getBrowserTimeZone(),
    });
  }, [
    isLoaded,
    selectedId,
    isDemo,
    schedule.timezone,
    updateFlightSchedule,
    user?.id,
  ]);

  // Local text for the daily limit so the field can be cleared/typed freely.
  const [limitText, setLimitText] = useState(String(schedule.sendLimit ?? 30));

  useEffect(() => {
    setLimitText(String(schedule.sendLimit ?? 30));
  }, [schedule.sendLimit]);

  // Baseline = the linked saved schedule (null = custom, nothing linked).
  // dirty = user changed the form after (or without) selecting a schedule.
  const [baseline, setBaseline] = useState<{
    id: number;
    data: ScheduleFields;
  } | null>(selectedId ? { id: selectedId, data: pickFields(schedule) } : null);
  const prevSelectedIdRef = useRef(selectedId);

  useEffect(() => {
    if (prevSelectedIdRef.current === selectedId) return;
    prevSelectedIdRef.current = selectedId;
    if (selectedId) {
      setBaseline({ id: selectedId, data: pickFields(schedule) });
    } else {
      // Deselect: values stay in the form but nothing is linked anymore.
      setBaseline(null);
    }
  }, [selectedId, schedule]);

  const dirty =
    baseline !== null &&
    JSON.stringify(pickFields(schedule)) !== JSON.stringify(baseline.data);
  // Renaming a linked schedule is an explicit "save as new": the typed name
  // is kept verbatim instead of getting a v2/v3 suffix.
  const nameEdited = baseline !== null && schedule.name !== baseline.data.name;

  // Only warn about unsaved changes when the form actually differs from the
  // linked schedule (or is a filled-in custom schedule).
  useEffect(() => {
    if (!dirty || isDemo) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [dirty, isDemo]);

  const toggleDay = (day: number) => {
    let newDays;
    if (schedule.activeDays.includes(day)) {
      newDays = schedule.activeDays.filter((d) => d !== day);
    } else {
      newDays = [...schedule.activeDays, day];
    }
    updateFlightSchedule({ activeDays: newDays.sort() });
  };

  const persistDefaultTimeZone = () => {
    if (!saveAsDefault) return;
    saveStoredDefaultTimeZone(user?.id, schedule.timezone);
  };

  const handleSave = async () => {
    if (schedule.activeDays.length === 0) {
      toast.error(t("Please select at least one active day."));
      return;
    }

    if (isDemo) {
      setStep(6);
      return;
    }

    // Selected schedule, untouched → pure reuse, nothing is written.
    if (selectedId && !dirty) {
      setLoading(true);
      try {
        await persistDraft();
        persistDefaultTimeZone();
        setStep(6);
      } catch {
        toast.error(t("Failed to save draft. Please try again."));
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    try {
      const baseName = schedule.name.trim() || "Custom Copilot Schedule";
      // A name the user typed is kept verbatim: renaming is an explicit
      // "save as new". Otherwise an edited copy is numbered (workdays →
      // workdays v2 → v3) so repeated edits stay distinguishable instead of
      // stacking identical "(edited)" names. Falls back to the old suffix if
      // the list can't be loaded.
      let name = baseName;
      if (selectedId && !nameEdited) {
        try {
          const list = await flightSchedulesApi.getAll();
          const existingNames = (list.data ?? []).map(
            (item: { name?: string | null }) => item.name ?? "",
          );
          name = nextScheduleCopyName(baseName, existingNames);
        } catch {
          name = `${baseScheduleName(baseName)} (edited)`;
        }
      }
      const payload = {
        name,
        sendLimit: schedule.sendLimitActive ? schedule.sendLimit : null,
        sendLimitActive: schedule.sendLimitActive,
        activeDays: [...schedule.activeDays].sort((a, b) => a - b),
        sendingHours: schedule.sendingHours,
        sendingHoursActive: schedule.sendingHoursActive,
        timezone: schedule.timezone,
      };
      const res = await flightSchedulesApi.create(payload);

      // Link the copilot to the new schedule and keep the store preview in sync.
      updateCopilotData({
        flightScheduleId: res.data.id,
        flightSchedule: payload,
      });

      try {
        await persistDraft();
      } catch {
        toast.error(t("Failed to save draft. Please try again."));
        return;
      }

      persistDefaultTimeZone();

      if (selectedId) {
        toast.success(
          t(
            "Changes saved as a new schedule — the original schedule was not changed.",
          ),
        );
      } else {
        toast.success(t("Flight schedule created and linked."));
      }
      setStep(6);
    } catch (error) {
      toast.error(t("Failed to create flight schedule. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full mx-auto bg-transparent min-h-150 text-fg">
      {/* Header Area */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-fg mb-1">
          {t("Configure Flight Schedule")}
        </h1>
        <p className="text-sm text-fg-muted">
          {t("Choose when and how your copilot sends emails.")}
        </p>
      </div>

      <div className="flex flex-col gap-8 w-full max-w-4xl">
        <div
          data-tour="tour-step5-name"
          className="grid grid-cols-1 lg:grid-cols-6 gap-6 border-b border-line-subtle pb-8"
        >
          <div className="col-span-1 lg:col-span-2">
            <h3 className="text-sm font-bold text-fg mb-1">
              {t("Schedule Name (if creating new)")}
            </h3>
            <p className="text-xs text-fg-muted">
              {t("Give this schedule a name so you can reuse it for other copilots.")}
            </p>
          </div>
          <div className="col-span-1 lg:col-span-4 pt-1">
            <input
              type="text"
              value={schedule.name}
              onChange={(e) => updateFlightSchedule({ name: e.target.value })}
              placeholder={t("e.g. My Custom Schedule")}
              className="w-full max-w-md px-4 py-2 border border-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-surface"
            />
          </div>
        </div>

        {/* Daily send limit */}
        <div
          data-tour="tour-step5-limit"
          className="grid grid-cols-1 lg:grid-cols-6 gap-6 border-b border-line-subtle pb-8"
        >
          <div className=" col-span-1 lg:col-span-2 ">
            <h3 className="text-sm font-bold text-fg mb-1">
              {t("Daily send limit")}
            </h3>
            <p className="text-xs text-fg-muted">
              {t("Maximum number of new emails to send per day.")}
            </p>
          </div>
          <div className="col-span-1 lg:col-span-4 flex items-start gap-4 flex-1 pt-1">
            {schedule.sendLimitActive ? (
              <div className=" w-full flex flex-col pt-1">
                <div className="flex items-center">
                  <div className="flex items-center border border-line rounded-lg overflow-hidden bg-surface">
                    <button
                      type="button"
                      onClick={() =>
                        updateFlightSchedule({
                          sendLimit: Math.max(
                            1,
                            (schedule.sendLimit || 30) - 1,
                          ),
                        })
                      }
                      className="px-4 py-2 text-fg-muted hover:text-fg hover:bg-subtle transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      inputMode="numeric"
                      value={limitText}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setLimitText(raw);
                        const n = parseInt(raw, 10);
                        if (!Number.isNaN(n) && n >= 1) {
                          updateFlightSchedule({ sendLimit: n });
                        }
                      }}
                      onBlur={() => {
                        const n = parseInt(limitText, 10);
                        const final =
                          Number.isNaN(n) || n < 1
                            ? (schedule.sendLimit ?? 30)
                            : n;
                        setLimitText(String(final));
                        if (final !== schedule.sendLimit) {
                          updateFlightSchedule({ sendLimit: final });
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") e.currentTarget.blur();
                      }}
                      className="w-20 px-2 py-2 text-center text-sm font-medium border-x border-line bg-surface focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateFlightSchedule({
                          sendLimit: (schedule.sendLimit || 30) + 1,
                        })
                      }
                      className="px-4 py-2 text-fg-muted hover:text-fg hover:bg-subtle transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="text-xs text-fg-subtle mt-2">
                  {t("Recommended: 20-50 per day for best deliverability")}
                </div>
              </div>
            ) : (
              <div className=" w-full flex items-start gap-3 p-4 rounded-xl border border-blue-200 bg-blue-50/50">
                <CircleAlert className="w-6 h-6 text-blue-500 shrink-0" />
                <div>
                  <h3 className="text-sm font-bold text-fg mb-1">
                    {t("Unlimited sending")}
                  </h3>
                  <p className="text-xs text-fg-2 font-medium leading-relaxed">
                    {t(
                      "Your copilot will send as many emails as possible within the active hours each day.",
                    )}
                  </p>
                </div>
              </div>
            )}
            <div className="pt-2">
              <button
                type="button"
                onClick={() =>
                  updateFlightSchedule({
                    sendLimitActive: !schedule.sendLimitActive,
                  })
                }
                className={`w-11 h-6 rounded-full transition-colors relative flex items-center shrink-0 ${
                  schedule.sendLimitActive ? "bg-blue-600" : "bg-line-strong"
                }`}
              >
                <div
                  className={`w-5 h-5 bg-surface rounded-full absolute shadow-sm transition-transform ${
                    schedule.sendLimitActive ? "translate-x-5" : "translate-x-1"
                  }`}
                ></div>
              </button>
            </div>
          </div>
        </div>

        {/* Active days */}
        <div
          data-tour="tour-step5-days"
          className="grid grid-cols-1 lg:grid-cols-6 gap-6 border-b border-line-subtle pb-8"
        >
          <div className="col-span-1 lg:col-span-2">
            <h3 className="text-sm font-bold text-fg mb-1">
              {t("Active days")}
            </h3>
            <p className="text-xs text-fg-muted">
              {t("Choose which days your copilot is allowed to send emails.")}
            </p>
          </div>

          <div className="col-span-1 lg:col-span-4 flex flex-wrap gap-2 flex-1 pt-1">
            {DAYS.map(({ value, label }) => {
              const isActive = schedule.activeDays.includes(value);
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => toggleDay(value)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all border ${
                    isActive
                      ? "border-blue-400 text-blue-600 bg-blue-50/30"
                      : "border-line text-fg-muted bg-surface hover:border-line-strong"
                  }`}
                >
                  {t(label)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sending hours */}
        <div
          data-tour="tour-step5-hours"
          className="grid grid-cols-1 lg:grid-cols-6 gap-6 border-b border-line-subtle pb-8"
        >
          <div className="col-span-1 lg:col-span-2">
            <h3 className="text-sm font-bold text-fg mb-1 flex items-center pr-2">
              {t("Sending hours")}
              <span className="font-normal text-fg-subtle text-xs ml-1">
                {t("(your timezone)")}
              </span>
            </h3>
            <p className="text-xs text-fg-muted">
              {t("Set the daily time window when your copilot can send emails.")}
            </p>
          </div>
          <div className="col-span-1 lg:col-span-4 flex items-start gap-4 flex-1 pt-1">
            {schedule.sendingHoursActive ? (
              <div className="flex flex-wrap items-center gap-4 flex-1 pt-1">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-fg-2">
                    {t("From")}
                  </span>
                  <div className="relative">
                    <select
                      value={schedule.sendingHours.start}
                      onChange={(e) =>
                        updateFlightSchedule({
                          sendingHours: {
                            ...schedule.sendingHours,
                            start: e.target.value,
                          },
                        })
                      }
                      className="appearance-none pl-9 pr-10 py-2 border border-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-surface text-fg-2"
                    >
                      {HOURS.map((hour) => (
                        <option key={hour} value={hour}>
                          {hour}
                        </option>
                      ))}
                    </select>
                    <Clock className="w-4 h-4 text-fg-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <ChevronDown className="w-4 h-4 text-fg-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-fg-2">{t("To")}</span>
                  <div className="relative">
                    <select
                      value={schedule.sendingHours.end}
                      onChange={(e) =>
                        updateFlightSchedule({
                          sendingHours: {
                            ...schedule.sendingHours,
                            end: e.target.value,
                          },
                        })
                      }
                      className="appearance-none pl-9 pr-10 py-2 border border-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-surface text-fg-2"
                    >
                      {HOURS.map((hour) => (
                        <option key={hour} value={hour}>
                          {hour}
                        </option>
                      ))}
                    </select>
                    <Clock className="w-4 h-4 text-fg-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <ChevronDown className="w-4 h-4 text-fg-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>
            ) : (
              <div className="w-full flex items-start gap-3 p-4 rounded-xl border border-blue-200 bg-blue-50/50">
                <CircleAlert className="w-6 h-6 text-blue-500 shrink-0" />
                <div>
                  <h3 className="text-sm font-bold text-fg mb-1">
                    {t("Sending hours are off")}
                  </h3>
                  <p className="text-xs text-fg-2 font-medium leading-relaxed">
                    {t("Availability: {value} (selected active days only).", {
                      value: t(formatAllDayAvailability(schedule.activeDays)),
                    })}
                  </p>
                </div>
              </div>
            )}

            <div className="pt-2">
              <button
                type="button"
                onClick={() =>
                  updateFlightSchedule({
                    sendingHoursActive: !schedule.sendingHoursActive,
                  })
                }
                className={`w-11 h-6 rounded-full transition-colors relative flex items-center shrink-0 ${
                  schedule.sendingHoursActive ? "bg-blue-600" : "bg-line-strong"
                }`}
              >
                <div
                  className={`w-5 h-5 bg-surface rounded-full absolute shadow-sm transition-transform ${
                    schedule.sendingHoursActive
                      ? "translate-x-5"
                      : "translate-x-1"
                  }`}
                ></div>
              </button>
            </div>
          </div>
        </div>

        {/* Default Timezone */}
        <div className="grid grid-cols-1 lg:grid-cols-6 gap-6 pb-2">
          <div className="col-span-1 lg:col-span-2">
            <h3 className="text-sm font-bold text-fg mb-1">
              {t("Default Timezone")}
            </h3>
            <p className="text-xs text-fg-muted">
              {t("Timezone for sending and scheduling.")}
            </p>
          </div>

          <div className="col-span-4 flex-1 pt-1">
            <TimeZoneSelect
              value={schedule.timezone}
              onChange={(timezone) => updateFlightSchedule({ timezone })}
              className="w-full max-w-md"
            />
            <label className="mt-3 flex max-w-md cursor-pointer items-start gap-2 text-xs font-medium text-slate-600">
              <input
                type="checkbox"
                checked={saveAsDefault}
                onChange={(e) => setSaveAsDefault(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-blue-600"
              />
              <span>
                Save this timezone as my default for new flight schedules
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Mode chip: makes explicit what "Save & Continue" will do */}
      {baseline === null ? (
        <div className="flex items-start gap-3 p-4 rounded-xl border border-line bg-subtle mt-8">
          <CircleAlert className="w-5 h-5 text-fg-muted shrink-0 mt-0.5" />
          <p className="text-xs font-medium text-fg-2 leading-relaxed">
            {t(
              "Custom schedule — a new schedule will be created and linked when you continue.",
            )}
          </p>
        </div>
      ) : dirty && nameEdited ? (
        <div className="flex items-start gap-3 p-4 rounded-xl border border-amber-200 bg-amber-50/60 mt-8">
          <CircleAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs font-medium text-amber-800 leading-relaxed">
            {t(
              "A new schedule named “{name}” will be created and linked. The original schedule stays unchanged.",
              { name: schedule.name.trim() || "Custom Copilot Schedule" },
            )}
          </p>
        </div>
      ) : dirty ? (
        <div className="flex items-start gap-3 p-4 rounded-xl border border-amber-200 bg-amber-50/60 mt-8">
          <CircleAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs font-medium text-amber-800 leading-relaxed">
            {t(
              "Modified from “{name}” — your changes will be saved as a new schedule. The original schedule stays unchanged.",
              { name: baseline.data.name },
            )}
          </p>
        </div>
      ) : (
        <div className="flex items-start gap-3 p-4 rounded-xl border border-blue-200 bg-blue-50/50 mt-8">
          <CircleAlert className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
          <p className="text-xs font-medium text-fg-2 leading-relaxed">
            {t(
              "Using saved schedule: {name} — nothing will be changed when you continue.",
              { name: baseline.data.name },
            )}
          </p>
        </div>
      )}

      <div data-tour="tour-step5-saved">
        <SavedListSection
          title="Saved flight schedules"
          count={savedSchedules.length}
          selectedLabel={savedSchedules.find((s) => s.id === selectedId)?.name}
          search={scheduleSearch}
          onSearchChange={setScheduleSearch}
          searchPlaceholder="Search by name…"
          noMatches={savedSchedules.length > 0 && filteredSchedules.length === 0}
        >
          <ScheduleList schedules={filteredSchedules} loading={schedulesLoading} />
        </SavedListSection>
      </div>

      <StepsActions
        onPress={handleSave}
        isLoading={loading}
        canContinue={schedule.activeDays.length > 0}
      />
    </div>
  );
}
