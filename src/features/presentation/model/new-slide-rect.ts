import type { SceneRect } from './deck';

export const DEFAULT_SLIDE_SIZE = { width: 1600, height: 900 };
const SLIDE_GAP = 160;

export function newSlideRect(lastSlide: SceneRect | undefined): SceneRect {
	if (!lastSlide) return { x: 0, y: 0, ...DEFAULT_SLIDE_SIZE };
	return {
		x: lastSlide.x + lastSlide.width + SLIDE_GAP,
		y: lastSlide.y,
		width: lastSlide.width,
		height: lastSlide.height,
	};
}
