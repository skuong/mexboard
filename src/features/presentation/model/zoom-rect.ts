import type { SceneRect } from './deck';

/** How far a click with the zoom tool magnifies the slide. */
export const ZOOM_FACTOR = 2;

/** The part of the slide to zoom into around a point, kept inside the slide. */
export function zoomRectAround(point: { x: number; y: number }, slide: SceneRect): SceneRect {
	const width = slide.width / ZOOM_FACTOR;
	const height = slide.height / ZOOM_FACTOR;
	const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
	return {
		x: clamp(point.x - width / 2, slide.x, slide.x + slide.width - width),
		y: clamp(point.y - height / 2, slide.y, slide.y + slide.height - height),
		width,
		height,
	};
}
