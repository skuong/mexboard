import { heightOf, noParts, placeText } from '../placed-parts';
import {
	contentAreaFrom,
	GAP_AFTER_ICON,
	GAP_UNDER_TITLE,
	type PlaceHeading,
	SLIDE_MARGIN,
	TOP_MARGIN,
} from './slide-heading';

const TITLE_SIZE = 64;

export const headingOnTop: PlaceHeading = ({ title, icon }, slideArea, { titleFont }, ruler) => {
	const iconSize = icon ? heightOf(['one line'], TITLE_SIZE, titleFont) : 0;
	const left = icon ? SLIDE_MARGIN + iconSize + GAP_AFTER_ICON : SLIDE_MARGIN;
	const width = slideArea.width - SLIDE_MARGIN - left;
	const lines = title ? ruler.wrap(title, TITLE_SIZE, width, titleFont) : [];
	const height = Math.max(heightOf(lines, TITLE_SIZE, titleFont), iconSize);
	const contentTop = height > 0 ? TOP_MARGIN + height + GAP_UNDER_TITLE : TOP_MARGIN;
	const iconArea = { x: SLIDE_MARGIN, y: TOP_MARGIN, width: iconSize, height: iconSize };
	return {
		parts: {
			...noParts(),
			texts: title ? [placeText('title', lines, TITLE_SIZE, { x: left, y: TOP_MARGIN })] : [],
			icons: icon ? [{ icon, area: iconArea }] : [],
		},
		contentArea: contentAreaFrom(SLIDE_MARGIN, contentTop, slideArea),
	};
};
