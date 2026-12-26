import type { SceneRect } from '../../model/deck';

export type Size = { width: number; height: number };

export function fitRect(viewport: Size, slide: SceneRect): SceneRect {
	const scale = Math.min(viewport.width / slide.width, viewport.height / slide.height);
	const width = slide.width * scale;
	const height = slide.height * scale;
	return { x: (viewport.width - width) / 2, y: (viewport.height - height) / 2, width, height };
}

export function lerpRect(from: SceneRect, to: SceneRect, progress: number): SceneRect {
	const lerp = (a: number, b: number) => a + (b - a) * progress;
	return {
		x: lerp(from.x, to.x),
		y: lerp(from.y, to.y),
		width: lerp(from.width, to.width),
		height: lerp(from.height, to.height),
	};
}

export function easeInOutCubic(progress: number): number {
	return progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
}

export function screenToScene(
	point: { x: number; y: number },
	screen: SceneRect,
	camera: SceneRect,
): { x: number; y: number } {
	const scale = camera.width / screen.width;
	return { x: camera.x + (point.x - screen.x) * scale, y: camera.y + (point.y - screen.y) * scale };
}

const OVERVIEW_MARGIN = 0.08;

/**
 * The view that shows both slides at once, with a margin around them, shaped
 * like `to` so the slide's box on screen keeps its size while zooming.
 */
export function overviewRect(from: SceneRect, to: SceneRect): SceneRect {
	const left = Math.min(from.x, to.x);
	const top = Math.min(from.y, to.y);
	const right = Math.max(from.x + from.width, to.x + to.width);
	const bottom = Math.max(from.y + from.height, to.y + to.height);
	const margin = Math.max(right - left, bottom - top) * OVERVIEW_MARGIN;
	const aspect = to.width / to.height;
	const width = Math.max(right - left + 2 * margin, (bottom - top + 2 * margin) * aspect);
	const height = width / aspect;
	return {
		x: (left + right) / 2 - width / 2,
		y: (top + bottom) / 2 - height / 2,
		width,
		height,
	};
}
