import type { SceneRect } from '../../model/deck';

export type Size = { width: number; height: number };

/** Where on screen a slide sits when it is as large as fits, centred, without stretching. */
export function fitRect(viewport: Size, slide: SceneRect): SceneRect {
	const scale = Math.min(viewport.width / slide.width, viewport.height / slide.height);
	const width = slide.width * scale;
	const height = slide.height * scale;
	return { x: (viewport.width - width) / 2, y: (viewport.height - height) / 2, width, height };
}

/** The rect `progress` of the way from `from` to `to`, with 0 at `from` and 1 at `to`. */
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

/** A point on the screen, relative to the stage, turned into scene coordinates. */
export function screenToScene(
	point: { x: number; y: number },
	screen: SceneRect,
	camera: SceneRect,
): { x: number; y: number } {
	const scale = camera.width / screen.width;
	return { x: camera.x + (point.x - screen.x) * scale, y: camera.y + (point.y - screen.y) * scale };
}
