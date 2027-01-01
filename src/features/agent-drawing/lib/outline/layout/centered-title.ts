import type { OutlineSlide_Serialize } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import { heightOf, noParts, type PlacedParts, placeText, type WrapText } from './placed-parts';

const SUBTITLE_SIZE = 44;
const ICON_HEIGHT = 150;
const GAP_UNDER_ICON = 50;
const GAP_UNDER_TITLE = 40;

export function centeredTitle(
	slide: OutlineSlide_Serialize,
	titleSize: number,
	slideArea: SceneRect,
	wrap: WrapText,
): PlacedParts {
	const width = slideArea.width - 200;
	const title = slide.title ? wrap(slide.title, titleSize, width) : [];
	const subtitle = slide.subtitle ? wrap(slide.subtitle, SUBTITLE_SIZE, width) : [];
	const iconHeight = slide.icon ? ICON_HEIGHT : 0;
	const iconGap = slide.icon ? GAP_UNDER_ICON : 0;
	const titleGap = title.length && subtitle.length ? GAP_UNDER_TITLE : 0;
	const titleHeight = heightOf(title, titleSize);
	const total = iconHeight + iconGap + titleHeight + titleGap + heightOf(subtitle, SUBTITLE_SIZE);

	const top = slideArea.y + (slideArea.height - total) / 2;
	const titleTop = top + iconHeight + iconGap;
	const subtitleTop = titleTop + titleHeight + titleGap;
	const texts = [
		placeText('title', title, titleSize, { x: slideArea.x, y: titleTop }, { centerIn: slideArea }),
		placeText(
			'subtitle',
			subtitle,
			SUBTITLE_SIZE,
			{ x: slideArea.x, y: subtitleTop },
			{ centerIn: slideArea },
		),
	].filter(({ text }) => text);
	if (!slide.icon) return { ...noParts(), texts };
	const iconArea = {
		x: slideArea.x + slideArea.width / 2 - iconHeight,
		y: top,
		width: 2 * iconHeight,
		height: iconHeight,
	};
	return { ...noParts(), texts, icons: [{ icon: slide.icon, area: iconArea }] };
}
