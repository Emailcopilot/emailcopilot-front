"use client";

import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import {
  AlertCircle,
  Building2,
  ChevronDown,
  Globe,
  LocateFixed,
  Map as MapIcon,
  Plus,
  X,
} from "lucide-react";
import { Country, City, ICountry, ICity } from "country-state-city";
import { targetAudiencesApi } from "@/lib/api";
import { isAdminAreaName } from "@/lib/cities";
import {
  MULTI_LOCATION_ENABLED,
  hasMultipleLocations,
  searchedLocationLabel,
} from "@/lib/locations";
import { toast } from "sonner";
import { useUser } from "@clerk/nextjs";
import { useI18n } from "@/lib/i18n";
import type { TargetAudience } from "@/store/copilotStore";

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
  placeholder = "Type to search…",
  emptyMessage = "No results found",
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
          placeholder={query === "" ? t(placeholder) : ""}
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
          {t(emptyMessage)}
        </div>
      )}
    </div>
  );
}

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

const BANNED_COUNTRIES = ["Germany"];

function isBannedCountry(country: string): boolean {
  return BANNED_COUNTRIES.includes(country);
}

const COUNTRY_DEMONYMS: Record<string, string> = {
  Netherlands: "Dutch",
  Belgium: "Belgian",
  "United States": "American",
  "United Kingdom": "British",
  Germany: "German",
  France: "French",
  Spain: "Spanish",
  Italy: "Italian",
  Canada: "Canadian",
  Australia: "Australian",
  Switzerland: "Swiss",
  Austria: "Austrian",
  Portugal: "Portuguese",
  Sweden: "Swedish",
  Norway: "Norwegian",
  Denmark: "Danish",
  Finland: "Finnish",
  Poland: "Polish",
  Ireland: "Irish",
  India: "Indian",
  Brazil: "Brazilian",
  Mexico: "Mexican",
  Japan: "Japanese",
  China: "Chinese",
};

type ModalLocation = { country: string; cities: string[] };

const EMPTY_LOCATION: ModalLocation = { country: "", cities: [] };

function LocationCard({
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
  location: ModalLocation;
  takenCountries: string[];
  onCountryChange: (country: string) => void;
  onCitiesChange: (cities: string[]) => void;
  onRemove: () => void;
}) {
  const { t, locale } = useI18n();
  const banned = isBannedCountry(location.country);
  const cityOptions = useMemo(
    () => getCitiesForCountry(location.country),
    [location.country],
  );
  const demonym = COUNTRY_DEMONYMS[location.country];
  const cityPlaceholder = !location.country
    ? t("Add a city")
    : locale === "en" && demonym
      ? t("Add a {country} city", { country: demonym })
      : t("Add a city in {country}", { country: location.country });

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
        <ChevronDown
          size={16}
          className="pointer-events-none mr-3 shrink-0 text-fg-subtle"
        />
        <select
          value={location.country}
          onChange={(e) => onCountryChange(e.target.value)}
          aria-label={t("Country")}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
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
      </div>

      {banned && (
        <div className="mt-3 flex gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
          <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-600" />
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
        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold text-fg">
            {t("Cities in {country}", {
              country: location.country || t("Country"),
            })}
          </p>
          <TagInput
            icon={<MapIcon size={15} />}
            options={cityOptions}
            selected={location.cities}
            onAdd={(value) =>
              onCitiesChange(
                MULTI_LOCATION_ENABLED ? [...location.cities, value] : [value],
              )
            }
            onRemove={(value) =>
              onCitiesChange(location.cities.filter((c) => c !== value))
            }
            onClearAll={() => onCitiesChange([])}
            placeholder={cityPlaceholder}
            emptyMessage={
              location.country ? t("No cities found") : t("Select a country first…")
            }
          />
          <p className="mt-2 text-xs text-fg-muted">
            {location.country
              ? MULTI_LOCATION_ENABLED
                ? t(
                    "Leave empty and your copilot will search all cities within {country}.",
                    { country: location.country },
                  )
                : t(
                    "Pick one city, or leave empty to search all of {country}.",
                    { country: location.country },
                  )
              : t(
                  "Choose a country first, then add cities (or leave empty for the whole country).",
                )}
          </p>
        </div>
      )}
    </div>
  );
}

interface TargetAudienceFormProps {
  initialData?: TargetAudience | null;
  onCancel: () => void;
  onSuccess: () => void;
}

export default function TargetAudienceForm({
  initialData,
  onCancel,
  onSuccess,
}: TargetAudienceFormProps) {
  const { t } = useI18n();
  const parseArray = (val: unknown): string[] => {
    if (!val) return [];
    if (Array.isArray(val))
      return val.filter((item): item is string => typeof item === "string");
    if (typeof val === "string")
      return val
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    return [];
  };

  const [name, setName] = useState(initialData?.name || "");
  const [industries, setIndustries] = useState<string[]>(
    parseArray(initialData?.searchQuery),
  );
  const [locations, setLocations] = useState<ModalLocation[]>(() => {
    const fromLocations = (initialData?.locations ?? [])
      .filter((location) => !!location?.country)
      .map((location) => ({
        country: location.country,
        cities: location.cities ?? [],
      }));
    if (fromLocations.length) return fromLocations;
    if (initialData?.country) {
      return [
        {
          country: initialData.country,
          cities: initialData.city ? [initialData.city] : [],
        },
      ];
    }
    return [{ ...EMPTY_LOCATION }];
  });
  const [saving, setSaving] = useState(false);

  const { user } = useUser();

  const updateLocation = (
    index: number,
    patch: Partial<ModalLocation>,
  ) => {
    setLocations((current) =>
      current.map((location, i) =>
        i === index ? { ...location, ...patch } : location,
      ),
    );
  };

  const hasBannedLocation = locations.some((location) =>
    isBannedCountry(location.country),
  );

  const handleCreate = async () => {
    if (!name.trim()) {
      toast.error(t("Target audience name is required."));
      return;
    }
    if (industries.length === 0) {
      toast.error(t("Add at least one industry."));
      return;
    }
    if (hasBannedLocation) {
      toast.error(t("We can't send to Germany yet"));
      return;
    }

    const validLocations = locations.filter(
      (location) =>
        !!location.country.trim() && !isBannedCountry(location.country),
    );

    try {
      setSaving(true);
      const payload = {
        name: name.trim(),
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
      };

      if (initialData) {
        await targetAudiencesApi.update(initialData.id, payload);
        toast.success(t("Target audience updated"));
      } else {
        await targetAudiencesApi.create(payload);
        toast.success(t("Target audience created"));
      }
      onSuccess();
    } catch (error) {
      toast.error(
        initialData
          ? t("Failed to update the target audience.")
          : t("Failed to create the target audience."),
      );
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="hide-scrollbar relative bg-surface rounded-2xl shadow-xl w-full max-w-xl p-6 max-h-[90vh] overflow-y-auto overscroll-contain">
      <button
        type="button"
        onClick={onCancel}
        disabled={saving}
        aria-label={t("Close")}
        className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-lg text-fg-subtle transition-colors hover:bg-muted hover:text-fg disabled:opacity-50"
      >
        <X size={18} />
      </button>
      <h2 className="text-lg font-bold mb-1 pr-10">
        {t("Define your Target Audience")}
      </h2>
      <p className="text-sm text-fg-muted mb-8">
        {t(
          "Tell your copilot who you want to reach and we’ll find the best matches.",
        )}
      </p>

      <div className="space-y-5">
        <div>
          <label className="text-sm font-bold mb-1 block">
            {t("Target Audience name")} <span className="text-red-500">*</span>
          </label>
          <p className="text-xs text-fg-muted mb-2">
            {t("Give your target a name so you can easily identify it later")}
          </p>
          <label className="flex items-center gap-2 border border-line rounded-lg px-3 py-2.5 min-h-10.5 cursor-text">
            <LocateFixed size={15} className="text-fg-subtle shrink-0" />
            <input
              className="no-focus-ring flex-1 outline-none focus:outline-none focus:ring-0 text-sm bg-transparent placeholder:text-fg-subtle"
              placeholder={t("E.g. Tech Leads in Amsterdam")}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
        </div>

        <div>
          <label className="text-sm font-bold mb-1 block">
            {t("Industry")} <span className="text-red-500">*</span>
          </label>
          <p className="text-xs text-fg-muted mb-2">
            {t("Choose the industry of your target companies.")}
          </p>
          <TagInput
            icon={<Building2 size={15} />}
            allowCustom
            selected={industries}
            onAdd={(value) => setIndustries([...industries, value])}
            onRemove={(value) =>
              setIndustries(industries.filter((i) => i !== value))
            }
            onClearAll={() => setIndustries([])}
            placeholder={t("Type and press Enter to add industries…")}
          />
        </div>

        <div>
          <label className="text-sm font-bold mb-1 block">{t("Location")}</label>
          <p className="text-xs text-fg-muted mb-3">
            {MULTI_LOCATION_ENABLED
              ? t("Add a country, then the cities you want inside it.")
              : t("Choose a country and, if you like, one city.")}
          </p>

          <div className="space-y-4">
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
              <LocationCard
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
                  setLocations((current) =>
                    current.filter((_, i) => i !== index),
                  )
                }
              />
            ))}

            {MULTI_LOCATION_ENABLED && (
              <button
                type="button"
                onClick={() =>
                  setLocations((current) => [
                    ...current,
                    { ...EMPTY_LOCATION },
                  ])
                }
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-line-strong py-2.5 text-sm font-medium text-primary hover:border-primary hover:bg-primary-light transition-colors"
              >
                <Plus size={15} /> {t("Add another country")}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-3 mt-8">
        <button
          onClick={onCancel}
          disabled={saving}
          className="flex-1 border border-line rounded-lg py-2.5 text-sm font-medium hover:bg-subtle transition-colors"
        >
          {t("Cancel")}
        </button>
        <button
          onClick={handleCreate}
          disabled={saving || hasBannedLocation}
          className="flex-1 btn-cta border border-transparent text-white rounded-lg py-2.5 text-sm font-medium transition-colors disabled:opacity-50"
        >
          {saving
            ? t("Saving...")
            : initialData
              ? t("Save Changes")
              : t("Create New Target Audience")}
        </button>
      </div>
    </div>
  );
}
