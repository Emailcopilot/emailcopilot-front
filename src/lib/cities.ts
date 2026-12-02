/**
 * The country-state-city list also holds municipalities and provinces
 * ("Gemeente Utrecht", "Province de Liège", "Province of Florence").
 * City pickers only offer real places, so filter those names out.
 */
const ADMIN_AREA_NAME =
  /^(gemeente|gemeinde|municipality|municipio|município|comune|commune de|province|provincie|provincia|arrondissement|landkreis|kreis|district of|county of|regierungsbezirk|bezirk)\b/i;

export function isAdminAreaName(name: string): boolean {
  return ADMIN_AREA_NAME.test(name);
}
