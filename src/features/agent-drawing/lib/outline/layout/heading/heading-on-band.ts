import { titleInThemeCase } from '../../theme/title-in-theme-case';
import { heightOf, placeText } from '../placed-parts';
import {
	contentAreaFrom,
	GAP_AFTER_ICON,
	GAP_UNDER_TITLE,
	type PlaceHeading,
	SLIDE_MARGIN,
} from './slide-heading';

const TITLE_SIZE = 54;
const BAND_PADDING = 56;

export const headingOnBand: PlaceHeading = ({ title, icon }, slideArea, theme, ruler) => {
	const { titleFont, soft } = theme;
	const { words, wordsBeforeCapitals } = titleInThemeCase(title, theme);
	const iconSize = icon ? heightOf(['one line'], TITLE_SIZE, titleFont) : 0;
	const left = icon ? SLIDE_MARGIN + iconSize + GAP_AFTER_ICON : SLIDE_MARGIN;
	const lines = ruler.wrap(words, TITLE_SIZE, slideArea.width - SLIDE_MARGIN - left, titleFont);
	const bandHeight = heightOf(lines, TITLE_SIZE, titleFont) + 2 * BAND_PADDING;
	const band = { x: 0, y: 0, width: slideArea.width, height: bandHeight };
	const iconArea = { x: SLIDE_MARGIN, y: BAND_PADDING, width: iconSize, height: iconSize };
	const titleText = placeText(
		'title',
		lines,
		TITLE_SIZE,
		{ x: left, y: BAND_PADDING },
		{ wordsBeforeCapitals },
	);
	return {
		parts: {
			texts: title ? [titleText] : [],
			icons: icon ? [{ icon, area: iconArea }] : [],
			shapes: [{ role: 'decoration', shape: { kind: 'rectangle', ...band, fill: soft } }],
		},
		contentArea: contentAreaFrom(SLIDE_MARGIN, bandHeight + GAP_UNDER_TITLE, slideArea),
	};
};
