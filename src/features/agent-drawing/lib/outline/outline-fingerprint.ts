import type { IconColor, OutlineSlide_Serialize } from '@/bindings';
import { iconNamesOn } from './outline-icons';

/** Changes when anything in the outline slide does, so an unchanged slide is left alone. */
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
	// Slides made before icons existed must keep the fingerprint they were saved with.
	return JSON.stringify(hasNewerParts ? [...content, slide.icon, slide.cards, iconColor] : content);
}
