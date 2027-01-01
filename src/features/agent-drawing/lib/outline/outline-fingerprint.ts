import type { IconColor, OutlineSlide_Serialize, SlideTheme } from '@/bindings';
import { DEFAULT_ICON_COLOR } from '../icons/icon-colors';
import { iconNamesOn } from './outline-icons';
import { DEFAULT_THEME } from './theme/slide-themes';

export type DeckLook = { theme: SlideTheme; iconColor: IconColor | null };

export function outlineFingerprint(
	slide: OutlineSlide_Serialize,
	{ theme, iconColor }: DeckLook,
): string {
	const { key, layout, title, subtitle, bullets, diagram, notes, transition, hidden, build } =
		slide;
	const content = [
		key,
		layout,
		title,
		subtitle,
		bullets,
		diagram,
		notes,
		transition,
		hidden,
		build,
	];
	const withIcons = [...content, slide.icon, slide.cards, iconColor ?? DEFAULT_ICON_COLOR];
	if (theme !== DEFAULT_THEME) return JSON.stringify([...withIcons, theme]);
	const hasIconsOrCards = Boolean(slide.cards?.length) || iconNamesOn(slide).length > 0;
	return JSON.stringify(hasIconsOrCards ? withIcons : content);
}
