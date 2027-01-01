import { colord } from 'colord';

const COLOR_TEXT = /^(#[\da-f]{3,8}|(rgb|rgba|hsl|hsla|hwb)\([^)]*\))$/i;

export function looksLikeColor(text: string): boolean {
	const trimmed = text.trim();
	return COLOR_TEXT.test(trimmed) && colord(trimmed).isValid();
}
