/** Quoted, because a font's name may start with a digit or hold a comma. */
export const cssFontName = (family: string) => `"${family.replace(/["\\]/g, '\\$&')}"`;
