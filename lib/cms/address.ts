/**
 * The database is shared with SNT Debate, where this site began as the /harvardcollegedebatingunionkorea section.
 * Addresses are still saved that way, so both sites can read the same pages. Here they are shown without that first part.
 */
export const storedRoot = "harvardcollegedebatingunionkorea";

/** harvardcollegedebatingunionkorea/register → register */
export const siteSlug = (stored: string) => stored.replace(new RegExp(`^${storedRoot}(?:/|(?=[?#])|$)`, "i"), "");

/** register → harvardcollegedebatingunionkorea/register */
export const storedSlug = (slug: string) => (slug ? `${storedRoot}/${slug}` : storedRoot);
