import type { IconColor } from '@/bindings';

export type IconInk = { strokeColor: string; isOnDark: boolean };

export const DEFAULT_ICON_COLOR: IconColor = 'blue';

export const ICON_COLORS: Record<IconColor, string> = {
	black: '#1e1e1e',
	gray: '#343a40',
	red: '#e03131',
	pink: '#c2255c',
	violet: '#6741d9',
	blue: '#1971c2',
	cyan: '#0c8599',
	teal: '#099268',
	green: '#2f9e44',
	orange: '#e8590c',
};
