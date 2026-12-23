import { colord } from 'colord';

const COLOR_TEXT = /^(#[\da-f]{3,8}|(rgb|rgba|hsl|hsla|hwb)\([^)]*\))$/i;

/**
 * Whether the text is one color and nothing else, like "#3b82f6" or
 * "rgb(59 130 246)". The history doesn't mark colors yet, so the pane reads
 * the text itself.
 */
export function looksLikeColor(text: string): boolean {
	const trimmed = text.trim();
	return COLOR_TEXT.test(trimmed) && colord(trimmed).isValid();
}
