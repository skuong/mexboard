import type { SceneRect } from '@/features/presentation/model/deck';
import type { ThemeStyle } from '../../theme/slide-themes';
import { type PlacedShape, placeText } from '../placed-parts';
import { headingOnTop } from './heading-on-top';
import {
	contentAreaFrom,
	GAP_AFTER_ICON,
	type PlaceHeading,
	SLIDE_MARGIN,
	TOP_MARGIN,
} from './slide-heading';

const TITLE_SIZE = 48;
const TITLE_WIDTH = 390;
const ICON_SIZE = 72;
const GAP_UNDER_RULE = 32;
const CONTENT_LEFT = 550;

export const headingBesideContent: PlaceHeading = ({ title, icon }, slideArea, theme, ruler) => {
	const top = TOP_MARGIN + GAP_UNDER_RULE;
	const titleTop = icon ? top + ICON_SIZE + GAP_AFTER_ICON : top;
	const lines = title ? ruler.wrap(title, TITLE_SIZE, TITLE_WIDTH, theme.titleFont) : [];
	const iconArea = { x: SLIDE_MARGIN, y: top, width: ICON_SIZE, height: ICON_SIZE };
	return {
		parts: {
			texts: title ? [placeText('title', lines, TITLE_SIZE, { x: SLIDE_MARGIN, y: titleTop })] : [],
			icons: icon ? [{ icon, area: iconArea }] : [],
			shapes: [ruleAcross(slideArea, theme)],
		},
		contentArea: contentAreaFrom(CONTENT_LEFT, top, slideArea),
	};
};

export const headingUnderRule: PlaceHeading = (slide, slideArea, theme, ruler) => {
	const { parts, contentArea } = headingOnTop(slide, slideArea, theme, ruler);
	const down = ({ y }: { y: number }) => y + GAP_UNDER_RULE;
	return {
		parts: {
			texts: parts.texts.map((text) => ({ ...text, y: down(text) })),
			icons: parts.icons.map(({ area, ...icon }) => ({
				...icon,
				area: { ...area, y: down(area) },
			})),
			shapes: [ruleAcross(slideArea, theme)],
		},
		contentArea: contentAreaFrom(SLIDE_MARGIN, down(contentArea), slideArea),
	};
};

function ruleAcross(slideArea: SceneRect, { ink }: ThemeStyle): PlacedShape {
	const points = [
		[SLIDE_MARGIN, TOP_MARGIN],
		[slideArea.width - SLIDE_MARGIN, TOP_MARGIN],
	] as const;
	return { role: 'decoration', shape: { kind: 'line', points, stroke: ink, lineWidth: 2 } };
}
