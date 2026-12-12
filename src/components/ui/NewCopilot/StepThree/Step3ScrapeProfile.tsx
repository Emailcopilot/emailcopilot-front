"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import {
  AlertCircle,
  Building2,
  ChevronDown,
  Globe,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Plus,
  X,
} from "lucide-react";
import { Country, City, ICountry, ICity } from "country-state-city";
import { isAdminAreaName } from "@/lib/cities";
import {
  MULTI_LOCATION_ENABLED,
  hasMultipleLocations,
  searchedLocationLabel,
} from "@/lib/locations";
import StepsActions from "../StepsActions";
import SavedListSection from "../SavedListSection";
import { useCopilotStore } from "@/store/copilotStore";
import type { TargetAudienceLocation } from "@/store/copilotStore";
import { useWizardTargetAudiences } from "@/lib/useWizardOptions";
import { targetAudiencesApi } from "@/lib/api";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";
import { useDemoMode } from "@/lib/demo/demo-mode";

// ── TagInput ─────────────────────────────────────────────────────────────────

interface TagInputProps {
  icon: React.ReactNode;
  options?: string[];
  selected: string[];
  onAdd: (value: string) => void;
  onRemove: (value: string) => void;
  onClearAll: () => void;
  placeholder?: string;
  emptyMessage?: string;
  allowCustom?: boolean;
}

function TagInput({
  icon,
  options = [],
  selected,
  onAdd,
  onRemove,
  onClearAll,
  placeholder,
  emptyMessage,
  allowCustom = false,
}: TagInputProps) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return options
      .filter((o) => !selected.includes(o) && o.toLowerCase().includes(q))
      .slice(0, 50);
  }, [options, selected, query]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleSelect = useCallback(
    (value: string) => {
      onAdd(value);
      setQuery("");
      setOpen(false);
      inputRef.current?.focus();
    },
    [onAdd],
  );

  const commitCustomValue = useCallback(() => {
    const trimmed = query.trim();
    if (trimmed !== "" && !selected.includes(trimmed)) {
      onAdd(trimmed);
    }
    setQuery("");
  }, [query, selected, onAdd]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") setOpen(false);
    if (e.key === "Backspace" && query === "" && selected.length > 0) {
      onRemove(selected[selected.length - 1]);
    }
    if ((e.key === "Enter" || e.key === "Tab") && query.trim() !== "") {
      if (e.key === "Enter") {
        e.preventDefault();
      }
      if (allowCustom) {
        commitCustomValue();
        setOpen(false);
      } else if (filtered.length > 0) {
        const match =
          filtered.find(
            (o) => o.toLowerCase() === query.trim().toLowerCase(),
          ) || filtered[0];
        if (!selected.includes(match)) {
          onAdd(match);
        }
        setQuery("");
        setOpen(false);
      }
    }
  };

  return (
    <div ref={containerRef} className="w-full relative">
      <div
        className="flex items-center gap-2 border border-line rounded-lg px-3 py-2.5 min-h-10.5 flex-wrap cursor-text"
        onClick={() => inputRef.current?.focus()}
      >
        <span className="text-fg-subtle shrink-0">{icon}</span>

        {selected.map((tag) => (
          <span
            key={tag}
            className="flex items-center gap-1.5 bg-primary-light text-primary text-xs font-medium px-2.5 py-1 rounded-full"
          >
            {tag}
            <button
              type="button"
              className="hover:opacity-70 transition-opacity"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.stopPropagation();
                onRemove(tag);
              }}
            >
              <X size={11} />
            </button>
          </span>
        ))}

        <input
          ref={inputRef}
          type="text"
          value={query}
          placeholder={query === "" ? (placeholder ?? t("Type to search…")) : ""}
          className="no-focus-ring flex-1 min-w-20 outline-none focus:outline-none focus:ring-0 focus:border-none text-sm bg-transparent placeholder:text-fg-subtle"
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            if (allowCustom) {
              commitCustomValue();
            }
            setOpen(false);
          }}
        />

        {selected.length > 0 && (
          <button
            type="button"
            className="ml-auto text-fg-faint hover:text-fg-subtle transition-colors shrink-0"
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.stopPropagation();
              onClearAll();
            }}
          >
            <X size={15} />
          </button>
        )}
      </div>

      {open && !allowCustom && filtered.length > 0 && (
        <ul className="absolute z-50 mt-1 w-full max-h-48 overflow-y-auto rounded-lg border border-line bg-surface shadow-lg py-1">
          {filtered.map((option) => (
            <li
              key={option}
              className="px-3 py-2 text-sm text-fg-2 hover:bg-primary-light hover:text-primary cursor-pointer transition-colors"
              onMouseDown={(e) => {
                e.preventDefault();
                handleSelect(option);
              }}
            >
              {option}
            </li>
          ))}
        </ul>
      )}

      {open && query.length > 0 && filtered.length === 0 && !allowCustom && (
        <div className="absolute z-50 mt-1 w-full rounded-lg border border-line bg-surface shadow-lg py-3 px-3 text-sm text-fg-subtle text-center">
          {emptyMessage ?? t("No results found")}
        </div>
      )}
    </div>
  );
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function buildCountryMap(): Map<string, ICountry> {
  const map = new Map<string, ICountry>();
  for (const c of Country.getAllCountries()) {
    map.set(c.name, c);
  }
  return map;
}

const COUNTRY_MAP = buildCountryMap();
const ALL_COUNTRY_NAMES = Array.from(COUNTRY_MAP.keys());

function getCitiesForCountry(countryName: string): string[] {
  const country = COUNTRY_MAP.get(countryName);
  if (!country) return [];
  const cities: ICity[] = City.getCitiesOfCountry(country.isoCode) ?? [];
  return Array.from(
    new Set(
      cities
        .map((city) => city.name)
        .filter((name) => !isAdminAreaName(name)),
    ),
  ).sort((a, b) => a.localeCompare(b));
}

function parseIndustries(query: string[] | string | null | undefined): string[] {
  if (!query) return [];
  if (Array.isArray(query)) return query;
  return query
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

const EMPTY_LOCATION: TargetAudienceLocation = { country: "", cities: [] };
const BANNED_COUNTRIES = ["Germany"];

function isBannedCountry(country: string): boolean {
  return BANNED_COUNTRIES.includes(country);
}

function CountryCard({
  index,
  showNumber,
  location,
  takenCountries,
  onCountryChange,
  onCitiesChange,
  onRemove,
}: {
  index: number;
  showNumber: boolean;
  location: TargetAudienceLocation;
  takenCountries: string[];
  onCountryChange: (country: string) => void;
  onCitiesChange: (cities: string[] | null) => void;
  onRemove: () => void;
}) {
  const { t } = useI18n();
  const cityOptions = useMemo(
    () => getCitiesForCountry(location.country),
    [location.country],
  );
  const banned = isBannedCountry(location.country);

  return (
    <div
      className={`rounded-xl border bg-surface p-4 ${
        banned ? "border-red-300" : "border-line"
      }`}
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="text-xs font-bold uppercase tracking-wide text-fg-muted">
          {t("Country")}
          {showNumber ? ` ${index + 1}` : ""}
        </span>
        <button
          type="button"
          onClick={onRemove}
          className="flex items-center gap-1 text-xs font-medium text-fg-muted hover:text-red-500 transition-colors"
        >
          <X size={12} /> {t("Remove")}
        </button>
      </div>

      <div
        className={`relative flex items-center overflow-hidden rounded-lg border ${
          banned ? "border-red-300" : "border-line focus-within:border-line-strong"
        }`}
      >
        <span
          className={`flex shrink-0 items-center border-r px-3 py-2.5 ${
            banned
              ? "border-red-200 bg-red-50 text-red-500"
              : "border-line text-fg-subtle"
          }`}
        >
          <Globe size={16} />
        </span>
        <span
          className={`min-w-0 flex-1 truncate px-3 py-2.5 text-sm font-medium ${
            location.country ? "text-fg" : "text-fg-subtle"
          }`}
        >
          {location.country || t("Select a country")}
        </span>
        <select
          value={location.country}
          onChange={(e) => onCountryChange(e.target.value)}
          aria-label={t("Country")}
          className="country-select absolute inset-0 h-full w-full cursor-pointer opacity-0"
        >
          <option value="">{t("Select a country")}</option>
          {ALL_COUNTRY_NAMES.filter(
            (country) =>
              country === location.country ||
              !takenCountries.includes(country),
          ).map((country) => (
            <option key={country} value={country}>
              {country}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          className="pointer-events-none mr-3 shrink-0 text-fg-subtle"
        />
      </div>

      {banned && (
        <div className="mt-3 flex gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0 text-red-600"
          />
          <div>
            <p className="text-sm font-semibold text-red-700">
              {t("We can't send to Germany yet")}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-red-700">
              {t(
                "German law requires a company's explicit permission before a first email, even between businesses. Pick another country for now, and we'll let you know if that changes.",
              )}
            </p>
          </div>
        </div>
      )}

      {!banned && (
        <div
          data-tour={index === 0 ? "tour-step3-city" : undefined}
          className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
        >
          <div className="min-w-0 flex-1">
            {location.cities === null ? (
              <div className="flex min-h-10.5 items-center gap-2 rounded-lg border border-dashed border-line px-3 py-2.5 text-xs text-fg-muted">
                <MapIcon size={15} className="shrink-0 text-fg-subtle" />
                {t("All cities within the selected countries are included.")}
              </div>
            ) : (
              <TagInput
                icon={<MapIcon size={15} />}
                options={cityOptions}
                selected={location.cities}
                onAdd={(value) =>
                  onCitiesChange(
                    MULTI_LOCATION_ENABLED
                      ? [...location.cities!, value]
                      : [value],
                  )
                }
                onRemove={(value) =>
                  onCitiesChange(location.cities!.filter((c) => c !== value))
                }
                onClearAll={() => onCitiesChange([])}
                placeholder={
                  location.country
                    ? MULTI_LOCATION_ENABLED
                      ? t("Search cities…")
                      : t("Search a city…")
                    : t("Select a country first…")
                }
                emptyMessage={
                  location.country
                    ? t("No cities found")
                    : t("Please select a country first")
                }
              />
            )}
          </div>

          <label className="flex shrink-0 cursor-pointer select-none items-center gap-2 pt-1 sm:pt-2.5">
            <input
              type="checkbox"
              checked={location.cities === null}
              onChange={(e) => onCitiesChange(e.target.checked ? null : [])}
              className="size-4 cursor-pointer accent-primary"
            />
            <span className="text-xs font-medium text-fg-2">
              {t("All cities")}
            </span>
          </label>
        </div>
      )}
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────────────────────

export default function Step3ScrapeProfile() {
  const {
    copilotData,
    updateTargetProfile,
    updateCopilotData,
    setStep,
    persistDraft,
  } = useCopilotStore();
  const profile = copilotData.targetProfile;
  const name = profile?.name ?? "";
  const industries = profile?.industries ?? [];
  const locations = profile?.locations?.length
    ? profile.locations
    : [EMPTY_LOCATION];
  const [loading, setLoading] = useState(false);
  const { t } = useI18n();
  const { isDemo } = useDemoMode();
  const { data: profiles = [], isLoading: loadingProfiles } =
    useWizardTargetAudiences();
  const [profileSearch, setProfileSearch] = useState("");

  const filteredProfiles = useMemo(() => {
    const q = profileSearch.trim().toLowerCase();
    if (!q) return profiles;
    return profiles.filter((p) =>
      [
        p.name,
        p.country,
        p.city,
        ...(p.locations ?? []).flatMap((l) => [l.country, ...l.cities]),
      ].some((value) => value?.toLowerCase().includes(q)),
    );
  }, [profiles, profileSearch]);

  useEffect(() => {
    if (isDemo) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDemo]);

  const clearLinkedAudience = useCallback(() => {
    if (copilotData.targetAudienceId) {
      updateCopilotData({ targetAudienceId: null });
    }
  }, [copilotData.targetAudienceId, updateCopilotData]);

  const updateLocations = useCallback(
    (next: TargetAudienceLocation[]) => {
      clearLinkedAudience();
      updateTargetProfile({ locations: next });
    },
    [clearLinkedAudience, updateTargetProfile],
  );

  const hydrateFromProfile = useCallback(
    (selected: (typeof profiles)[number]) => {
      const fromLocations: TargetAudienceLocation[] = (selected.locations ?? [])
        .filter((location) => !!location?.country)
        .map((location) => ({
          country: location.country,
          cities: location.cities ?? [],
        }));
      const legacy: TargetAudienceLocation[] = selected.country
        ? [
            {
              country: selected.country,
              cities: selected.city ? [selected.city] : [],
            },
          ]
        : [];
      const parsedIndustries = parseIndustries(selected.searchQuery);
      updateTargetProfile({
        name: selected.name ?? "",
        industries: parsedIndustries.length
          ? parsedIndustries
          : selected.name
            ? [selected.name]
            : [],
        locations: fromLocations.length
          ? fromLocations
          : legacy.length
            ? legacy
            : [EMPTY_LOCATION],
      });
    },
    [updateTargetProfile],
  );

  useEffect(() => {
    const selectedId = copilotData.targetAudienceId;
    if (!selectedId || profiles.length === 0) return;
    const selected = profiles.find((p) => p.id === selectedId);
    if (selected) hydrateFromProfile(selected);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [copilotData.targetAudienceId, profiles]);

  // New copilot with no country yet: reuse the country of the most recently
  // created saved audience. Once, so clearing it does not bring it back.
  const prefilledCountry = useRef(false);
  useEffect(() => {
    if (prefilledCountry.current || loadingProfiles) return;
    if (copilotData.targetAudienceId || locations.some((l) => !!l.country)) {
      prefilledCountry.current = true;
      return;
    }
    const latest = profiles
      .filter((p) => p.country && !isBannedCountry(p.country))
      .reduce<(typeof profiles)[number] | null>(
        (best, p) =>
          !best ||
          new Date(p.createdAt).getTime() > new Date(best.createdAt).getTime()
            ? p
            : best,
        null,
      );
    prefilledCountry.current = true;
    if (latest?.country) {
      updateTargetProfile({
        locations: [{ country: latest.country, cities: null }],
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadingProfiles, profiles]);

  const updateLocation = (
    index: number,
    patch: Partial<TargetAudienceLocation>,
  ) => {
    updateLocations(
      locations.map((location, i) =>
        i === index ? { ...location, ...patch } : location,
      ),
    );
  };

  const hasLocation = locations.some((location) => !!location.country.trim());
  const hasBannedLocation = locations.some((location) =>
    isBannedCountry(location.country),
  );
  const canContinue =
    !hasBannedLocation &&
    (isDemo ||
      !!copilotData.targetAudienceId ||
      (name.trim() !== "" && industries.length > 0 && hasLocation));

  const handleONpress = async () => {
    if (isDemo) {
      setStep(4);
      return;
    }
    if (copilotData.targetAudienceId) {
      setLoading(true);
      try {
        await persistDraft();
        setStep(4);
      } catch {
        toast.error(t("Failed to save draft. Please try again."));
      } finally {
        setLoading(false);
      }
      return;
    }

    const validLocations = locations.filter(
      (location) =>
        !!location.country.trim() && !isBannedCountry(location.country),
    );
    try {
      setLoading(true);
      const res = await targetAudiencesApi.create({
        name: name.trim() || industries[0],
        searchQuery: industries.join(", ").slice(0, 500),
        country: validLocations[0]?.country,
        city: validLocations[0]?.cities?.[0],
        ...(validLocations.length > 0
          ? {
              locations: validLocations.map((location) => ({
                country: location.country,
                cities: location.cities ?? [],
              })),
            }
          : {}),
      });
      if (res.data?.id) {
        updateCopilotData({ targetAudienceId: res.data.id });
      }
      try {
        await persistDraft();
      } catch {
        toast.error(t("Failed to save draft. Please try again."));
        return;
      }
      setStep(4);
      toast.success(t("Target Audience created successfully"));
    } catch (error) {
      console.error(error);
      toast.error(t("Failed to create target audience"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h2 className="text-lg font-bold mb-1">{t("Define your Target Audience")}</h2>
      <p className="text-sm text-fg-muted mb-12">
        {t(
          "Tell your copilot who you want to reach and we’ll find the best matches.",
        )}
      </p>

      <div className="space-y-8">
        {/* Target Audience name */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 lg:gap-6 items-start">
          <div>
            <h3 className="text-sm relative font-bold text-fg">
              {t("Target Audience name")}
              <span className="text-sm font-semibold text-red-500 absolute">
                *
              </span>
            </h3>
            <p className="text-xs text-fg-muted mt-1">
              {t("Give your target a name so you can easily identify it later")}
            </p>
          </div>
          <div className="lg:col-span-2">
            <label className="flex items-center gap-2 border border-line rounded-lg px-3 py-2.5 min-h-10.5 cursor-text">
              <LocateFixed size={15} className="text-fg-subtle shrink-0" />
              <input
                className="no-focus-ring flex-1 outline-none focus:outline-none focus:ring-0 text-sm bg-transparent placeholder:text-fg-subtle"
                placeholder={t("E.g. Tech Leads in Amsterdam")}
                value={name}
                onChange={(e) => {
                  clearLinkedAudience();
                  updateTargetProfile({ name: e.target.value });
                }}
              />
            </label>
          </div>
        </div>

        {/* Industry */}
        <div
          data-tour="tour-step3-industry"
          className="grid grid-cols-1 lg:grid-cols-3 gap-2 lg:gap-6 items-start"
        >
          <div>
            <h3 className="text-sm relative font-bold text-fg">
              {t("Industry")}
              <span className="text-sm font-semibold text-red-500 absolute">
                *
              </span>
            </h3>
            <p className="text-xs text-fg-muted mt-1">
              {t("Choose the industry of your target companies.")}
            </p>
          </div>
          <div className="lg:col-span-2">
            <TagInput
              icon={<Building2 size={15} />}
              allowCustom
              selected={industries}
              onAdd={(value) => {
                clearLinkedAudience();
                updateTargetProfile({ industries: [...industries, value] });
              }}
              onRemove={(value) => {
                clearLinkedAudience();
                updateTargetProfile({
                  industries: industries.filter((i) => i !== value),
                });
              }}
              onClearAll={() => {
                clearLinkedAudience();
                updateTargetProfile({ industries: [] });
              }}
              placeholder={t("Type and press Enter to add industries…")}
            />
          </div>
        </div>

        {/* Location */}
        <div
          data-tour="tour-step3-country"
          className="grid grid-cols-1 lg:grid-cols-3 gap-2 lg:gap-6 items-start"
        >
          <div>
            <h3 className="text-sm font-bold text-fg">{t("Location")}</h3>
            <p className="text-xs text-fg-muted mt-1">
              {MULTI_LOCATION_ENABLED
                ? t("Add a country, then the cities you want inside it.")
                : t("Choose a country and, if you like, one city.")}
            </p>
          </div>
          <div className="lg:col-span-2 space-y-4">
            {!MULTI_LOCATION_ENABLED && hasMultipleLocations({ locations }) && (
              <div className="flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
                <AlertCircle size={18} className="mt-0.5 shrink-0 text-amber-600" />
                <p className="text-xs leading-relaxed text-amber-800">
                  {t(
                    "For now your copilot only searches {location}. Searching more countries and cities is coming soon.",
                    { location: searchedLocationLabel({ locations }) },
                  )}
                </p>
              </div>
            )}
            {locations.map((location, index) => (
              <CountryCard
                key={index}
                index={index}
                showNumber={MULTI_LOCATION_ENABLED || locations.length > 1}
                location={location}
                takenCountries={locations.map((l) => l.country)}
                onCountryChange={(country) =>
                  updateLocation(index, { country, cities: [] })
                }
                onCitiesChange={(cities) => updateLocation(index, { cities })}
                onRemove={() =>
                  updateLocations(
                    locations.filter((_, i) => i !== index),
                  )
                }
              />
            ))}
            {MULTI_LOCATION_ENABLED && (
              <button
                type="button"
                onClick={() =>
                  updateLocations([...locations, { ...EMPTY_LOCATION }])
                }
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-line-strong py-2.5 text-sm font-medium text-fg-2 hover:border-primary hover:text-primary transition-colors"
              >
                <Plus size={15} /> {t("Add another country")}
              </button>
            )}
          </div>
        </div>
      </div>

      <SavedListSection
        title="Saved target audiences"
        count={profiles.length}
        selectedLabel={
          profiles.find((p) => p.id === copilotData.targetAudienceId)?.name
        }
        selectedId={copilotData.targetAudienceId}
        search={profileSearch}
        onSearchChange={setProfileSearch}
        searchPlaceholder="Search by name, country or city…"
        noMatches={profiles.length > 0 && filteredProfiles.length === 0}
        openOnPrepare="saved-audiences-open"
      >
        {loadingProfiles ? (
          <div className="text-sm text-fg-muted">
            {t("Loading target audiences...")}
          </div>
        ) : profiles.length === 0 ? (
          <div className="text-sm text-fg-muted bg-subtle border border-line-subtle rounded-lg p-6 text-center">
            {t("No saved target audiences yet.")}
          </div>
        ) : (
          <div
            data-tour="tour-step3-saved"
            className="grid grid-cols-1 lg:grid-cols-2 gap-4"
          >
            {filteredProfiles.map((profile) => {
              const cardCountries = profile.locations?.length
                ? profile.locations.map((l) => l.country).filter(Boolean).join(", ")
                : profile.country;
              const cardCities = profile.locations?.length
                ? Array.from(
                    new Set(profile.locations.flatMap((l) => l.cities ?? [])),
                  ).join(", ")
                : profile.city;
              return (
                <div
                  key={profile.id}
                  className={`relative p-4 rounded-xl border transition-all cursor-pointer ${
                    copilotData.targetAudienceId === profile.id
                      ? "border-primary/20 bg-primary/5"
                      : "border-line hover:border-primary/20 hover:bg-primary/5"
                  }`}
                  onClick={() => {
                    if (copilotData.targetAudienceId === profile.id) {
                      updateCopilotData({ targetAudienceId: null });
                    } else {
                      updateCopilotData({ targetAudienceId: profile.id });
                      hydrateFromProfile(profile);
                    }
                  }}
                >
                  <h4 className="font-semibold text-fg line-clamp-1">
                    {profile.name}
                  </h4>
                  <div className="flex items-center gap-4 mt-3 text-xs text-fg-muted">
                    <div className="flex items-center gap-1.5">
                      <MapPin size={14} className="text-fg-subtle" />
                      <span>{cardCountries || t("All")}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Building2 size={14} className="text-fg-subtle" />
                      <span>{cardCities || t("All cities")}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </SavedListSection>

      <StepsActions
        onPress={() => handleONpress()}
        isLoading={loading}
        canContinue={canContinue}
      />
    </>
  );
}
