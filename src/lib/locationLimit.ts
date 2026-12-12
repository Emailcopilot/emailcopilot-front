/**
 * Temporary: one country and one city per target audience.
 *
 * The API stores the full `locations` array, but the scraper still only reads the
 * legacy `country` and `city` fields (the first country and its first city). Until the
 * backend scraper uses `locations`, the UI only lets people pick what is actually
 * searched. To allow several countries and cities again, set this to false.
 */
export const SINGLE_LOCATION_ONLY = true;

type Loc = { country: string; cities: string[] | null };

/** Keep only the first country and its first city, matching what the scraper uses. */
export function limitLocations<T extends Loc>(locations: T[]): T[] {
  if (!SINGLE_LOCATION_ONLY) return locations;
  return locations.slice(0, 1).map((location) => ({
    ...location,
    cities: location.cities === null ? null : location.cities.slice(0, 1),
  }));
}
