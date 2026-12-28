import type { OutlineSlide_Serialize, SlideLayout } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import { bulletList } from './layout/bullet-list';
import { cardGrid } from './layout/card-grid';
import { centeredTitle } from './layout/centered-title';
import { heightOf, type PlacedParts, placeText, type WrapText } from './layout/placed-parts';

export type SlidePlan = PlacedParts & { diagramArea: SceneRect | null };

const MARGIN = 100;
const TOP_MARGIN = 80;
const TITLE_SIZES = { title: 96, section: 80, heading: 64 };

export function slideLayout(slide: OutlineSlide_Serialize): SlideLayout {
	if (slide.layout) return slide.layout;
	if (slide.diagram) return 'diagram';
	if (slide.cards?.length) return 'cards';
	return slide.bullets?.length ? 'bullets' : 'title';
}

/** Where each piece of the slide goes, sized for a 1600 x 900 frame and scaled to this one. */
export function planSlide(
	slide: OutlineSlide_Serialize,
	rect: SceneRect,
	wrap: WrapText,
): SlidePlan {
	const layout = slideLayout(slide);
	const unit = rect.width / 1600;
	if (layout === 'title' || layout === 'section') {
		const title = centeredTitle(slide, TITLE_SIZES[layout] * unit, rect, unit, wrap);
		return { ...title, diagramArea: null };
	}

	const heading = placeHeading(slide, rect, unit, wrap);
	const bottom = rect.y + rect.height - TOP_MARGIN * unit;
	const area = {
		x: rect.x + MARGIN * unit,
		y: heading.bottom,
		width: rect.width - 2 * MARGIN * unit,
		height: Math.max(0, bottom - heading.bottom),
	};
	if (layout === 'diagram') return { ...heading, diagramArea: area };
	const content =
		layout === 'cards'
			? cardGrid(slide.cards ?? [], area, unit, wrap)
			: bulletList(slide.bullets ?? [], area, unit, wrap);
	return {
		texts: [...heading.texts, ...content.texts],
		icons: [...heading.icons, ...content.icons],
		diagramArea: null,
	};
}

/** The title at the top of the slide, with its icon to the left. */
function placeHeading(
	{ title, icon }: OutlineSlide_Serialize,
	rect: SceneRect,
	unit: number,
	wrap: WrapText,
): PlacedParts & { bottom: number } {
	const [left, top] = [rect.x + MARGIN * unit, rect.y + TOP_MARGIN * unit];
	const fontSize = TITLE_SIZES.heading * unit;
	const iconSize = icon ? heightOf(['one line'], fontSize) : 0;
	const titleLeft = icon ? left + iconSize + 28 * unit : left;
	const lines = title ? wrap(title, fontSize, rect.x + rect.width - MARGIN * unit - titleLeft) : [];
	const height = Math.max(heightOf(lines, fontSize), iconSize);
	return {
		texts: title ? [placeText('title', lines, fontSize, { x: titleLeft, y: top })] : [],
		icons: icon ? [{ icon, area: { x: left, y: top, width: iconSize, height: iconSize } }] : [],
		bottom: height > 0 ? top + height + 60 * unit : top,
	};
}
