import type { ThemeStyle } from './slide-themes';

const WHITE = '#ffffff';
const HEX_COLOR = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

export const THEME_COLOR_WORDS = [
	'ink',
	'muted',
	'accent',
	'onAccent',
	'soft',
	'paper',
	'deep',
	'quiet',
	'background',
] as const;
type ThemeColorWord = (typeof THEME_COLOR_WORDS)[number];

export function themeColor(color: string, theme: ThemeStyle): string {
	if (!isThemeColorWord(color)) return color;
	return color === 'background' ? (theme.background ?? WHITE) : theme[color];
}

export const isDrawableColor = (color: string) => isThemeColorWord(color) || HEX_COLOR.test(color);

const isThemeColorWord = (color: string): color is ThemeColorWord =>
	THEME_COLOR_WORDS.some((word) => word === color);
