export type Theme = 'light' | 'dark';

export type Backdrop = 'dark' | 'light' | 'theme';

export function getThemeVariant(variants: readonly string[], theme: Theme): string {
	return variants.includes(theme) ? theme : 'default';
}

export function isDrawnOnlyIn(svg: string, tone: Theme): boolean {
	const inks = getInkColors(svg);
	return inks.length > 0 && inks.every((color) => isTone(color, tone));
}

export function getVariantBackdrop(variant: string, svg: string | undefined): Backdrop {
	if (/^dark$|Dark$/.test(variant)) return 'dark';
	if (/^light$|Light$/.test(variant)) return 'light';
	if (svg === undefined) return 'theme';
	const inks = getInkColors(svg);
	const hasDarkInk = inks.some((color) => isTone(color, 'dark'));
	const hasLightInk = inks.some((color) => isTone(color, 'light'));
	if (hasDarkInk && !hasLightInk) return 'light';
	if (hasLightInk && !hasDarkInk) return 'dark';
	return 'theme';
}

const SHAPE_TAG = /<(?:path|circle|rect|ellipse|polygon|polyline|text)\b[^>]*>/gi;

function getInkColors(svg: string): string[] {
	const colors = [
		...svg.matchAll(/(?:fill|stroke)(?:="|:\s*)(#[0-9a-f]{3,8}|black|white|currentColor)\b/gi),
	].map((match) => match[1].toLowerCase());
	return hasShapesInDefaultBlack(svg) ? [...colors, 'black'] : colors;
}

function hasShapesInDefaultBlack(svg: string): boolean {
	const rootTag = svg.match(/<svg\b[^>]*>/i)?.[0] ?? '';
	if (/\bfill[=:]/i.test(rootTag) || /<g\b[^>]*\bfill[=:]/i.test(svg)) return false;
	return [...svg.matchAll(SHAPE_TAG)].some(([tag]) => !/\b(?:fill|stroke)[=:]/i.test(tag));
}

function isTone(color: string, tone: Theme): boolean {
	return tone === 'dark' ? luminance(color) < 0.2 : luminance(color) > 0.85;
}

function luminance(color: string): number {
	if (color === 'black' || color === 'currentcolor') return 0;
	if (color === 'white') return 1;
	const hex = color.slice(1);
	const fullHex =
		hex.length <= 4 ? [...hex.slice(0, 3)].map((digit) => digit + digit).join('') : hex;
	const [red, green, blue] = [0, 2, 4].map(
		(start) => Number.parseInt(fullHex.slice(start, start + 2), 16) / 255,
	);
	return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}
