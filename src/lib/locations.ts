// The scraper only searches the single `country` + `city` fields of a target
// audience; it ignores the `locations` array (Freedcamp MS4: "Scraper: use the
// locations array"). Until that is built, the forms allow one country and one
// city. Flip to true once the scraper loops over every location.
export const MULTI_LOCATION_ENABLED = false;

type AudienceLocations = {
  locations?: { country: string; cities: string[] | null }[] | null;
  country?: string | null;
  city?: string | null;
};

/** True when an audience has more than one country or more than one city. */
export function hasMultipleLocations(audience: AudienceLocations): boolean {
  const locations = (audience.locations ?? []).filter((l) => !!l?.country);
  return (
    locations.length > 1 || locations.some((l) => (l.cities ?? []).length > 1)
  );
}

/** The one location the scraper searches today, e.g. "Amsterdam, Netherlands". */
export function searchedLocationLabel(audience: AudienceLocations): string {
  const first = (audience.locations ?? []).find((l) => !!l?.country);
  const country = audience.country || first?.country || "";
  const city = audience.city || first?.cities?.[0] || "";
  return [city, country].filter(Boolean).join(", ");
}
