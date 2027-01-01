export const THESVG_WEBSITE_URL = 'https://thesvg.org';

export function getThesvgIconUrl(slug: string, variant = 'default'): string {
	return `${THESVG_WEBSITE_URL}/icons/${encodeURIComponent(slug)}/${getVariantFileName(variant)}`;
}

export function getVariantFileName(variant: string): string {
	return `${variant.replace(/[A-Z]/g, (letter) => `-${letter.toLocaleLowerCase()}`)}.svg`;
}

export function getVariantLabel(variant: string): string {
	const words = variant.replace(/[A-Z]/g, (letter) => ` ${letter.toLocaleLowerCase()}`);
	return words.charAt(0).toLocaleUpperCase() + words.slice(1);
}

export function describeVariant(variant: string): string {
	if (variant === 'dark' || variant === 'light') return `For ${variant}`;
	return getVariantLabel(variant).replace(/ (dark|light)$/, ' for $1');
}
