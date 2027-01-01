import { noParts } from '../placed-parts';
import { contentAreaFrom, type PlaceHeading, SLIDE_MARGIN, TOP_MARGIN } from './slide-heading';

export const noHeading: PlaceHeading = (_slide, slideArea) => ({
	parts: noParts(),
	contentArea: contentAreaFrom(SLIDE_MARGIN, TOP_MARGIN, slideArea),
});
