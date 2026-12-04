/** Menus list the first few tools of each category; the category page lists the rest. */
export const MENU_PER_CATEGORY = 6

/**
 * Four columns across, fewer when there are fewer categories; one category spreads over four.
 * Six categories take three columns of two, which balance with no hole where four would leave one.
 */
export function menuColumns(groups: number) {
  if (groups <= 1) return 4
  if (groups <= 4) return groups
  return groups % 4 === 0 ? 4 : groups % 3 === 0 ? 3 : 4
}

/** "HEIC to JPG Converter" reads as "HEIC to JPG" in a row of pills that are all converters. */
export function pillName(name: string) {
  return name.replace(/ Converter$/, '')
}
