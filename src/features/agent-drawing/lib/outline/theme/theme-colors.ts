import type { IconColor, SlideTheme } from '@/bindings';
import { ICON_COLORS, type IconInk } from '../../icons/icon-colors';
import type { NewDrawingLook } from '../../scene/drawing-scene';
import { THEME_STYLES } from './slide-themes';

export function iconInk(theme: SlideTheme, askedFor: IconColor | null): IconInk {
	const { accent, isDark } = THEME_STYLES[theme];
	return { strokeColor: askedFor ? ICON_COLORS[askedFor] : accent, isOnDark: isDark };
}

export function newDrawingLook(theme: SlideTheme): NewDrawingLook | undefined {
	const { background } = THEME_STYLES[theme];
	return background ? { backgroundColor: background, keepsColors: true } : undefined;
}
