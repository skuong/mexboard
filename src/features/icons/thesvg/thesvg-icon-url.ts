export const THESVG_WEBSITE_URL = 'https://thesvg.org';

/**
 * The address of one logo variant on thesvg.org. Variants are named in
 * camelCase ("wordmarkLight") but stored as kebab-case files
 * ("wordmark-light.svg"), the same rule the app's Rust side uses.
 */
export function getThesvgIconUrl(slug: string, variant = 'default'): string {
	return `${THESVG_WEBSITE_URL}/icons/${encodeURIComponent(slug)}/${getVariantFileName(variant)}`;
}

export function getVariantFileName(variant: string): string {
	return `${variant.replace(/[A-Z]/g, (letter) => `-${letter.toLocaleLowerCase()}`)}.svg`;
}

/** "wordmarkLight" → "Wordmark light" */
export function getVariantLabel(variant: string): string {
	const words = variant.replace(/[A-Z]/g, (letter) => ` ${letter.toLocaleLowerCase()}`);
	return words.charAt(0).toLocaleUpperCase() + words.slice(1);
}
