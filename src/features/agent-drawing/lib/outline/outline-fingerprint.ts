import type { IconColor, OutlineSlide_Serialize } from '@/bindings';
import { iconNamesOn } from './outline-icons';

export function outlineFingerprint(slide: OutlineSlide_Serialize, iconColor: IconColor): string {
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
	const hasNewerParts = Boolean(slide.cards?.length) || iconNamesOn(slide).length > 0;
	return JSON.stringify(hasNewerParts ? [...content, slide.icon, slide.cards, iconColor] : content);
}
