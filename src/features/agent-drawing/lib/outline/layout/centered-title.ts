import type { OutlineSlide_Serialize } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import { heightOf, type PlacedParts, placeText, type WrapText } from './placed-parts';

const ICON_HEIGHT = 150;
const GAP_UNDER_ICON = 50;
const GAP_UNDER_TITLE = 40;

/** An icon, a title and a subtitle in the middle of a title or section slide. */
export function centeredTitle(
	slide: OutlineSlide_Serialize,
	titleSize: number,
	rect: SceneRect,
	unit: number,
	wrap: WrapText,
): PlacedParts {
	const width = rect.width - 200 * unit;
	const subtitleSize = 44 * unit;
	const title = slide.title ? wrap(slide.title, titleSize, width) : [];
	const subtitle = slide.subtitle ? wrap(slide.subtitle, subtitleSize, width) : [];
	const iconHeight = slide.icon ? ICON_HEIGHT * unit : 0;
	const iconGap = slide.icon ? GAP_UNDER_ICON * unit : 0;
	const titleGap = title.length && subtitle.length ? GAP_UNDER_TITLE * unit : 0;
	const titleHeight = heightOf(title, titleSize);
	const total = iconHeight + iconGap + titleHeight + titleGap + heightOf(subtitle, subtitleSize);

	const top = rect.y + (rect.height - total) / 2;
	const titleTop = top + iconHeight + iconGap;
	const subtitleTop = titleTop + titleHeight + titleGap;
	const texts = [
		placeText('title', title, titleSize, { x: rect.x, y: titleTop }, { centerIn: rect }),
		placeText(
			'subtitle',
			subtitle,
			subtitleSize,
			{ x: rect.x, y: subtitleTop },
			{ centerIn: rect },
		),
	].filter(({ text }) => text);
	if (!slide.icon) return { texts, icons: [] };
	const iconArea = {
		x: rect.x + rect.width / 2 - iconHeight,
		y: top,
		width: 2 * iconHeight,
		height: iconHeight,
	};
	return { texts, icons: [{ icon: slide.icon, area: iconArea }] };
}
