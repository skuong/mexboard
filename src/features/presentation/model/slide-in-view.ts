import type { DeckSlide, SceneRect } from './deck';

export type VisibleScene = SceneRect;

export function slideInView(slides: readonly DeckSlide[], view: VisibleScene): DeckSlide | null {
	const centerX = view.x + view.width / 2;
	const centerY = view.y + view.height / 2;
	let nearest: DeckSlide | null = null;
	let nearestDistance = Number.POSITIVE_INFINITY;
	for (const slide of slides) {
		if (!overlaps(slide.rect, view)) continue;
		const { x, y, width, height } = slide.rect;
		if (centerX >= x && centerX <= x + width && centerY >= y && centerY <= y + height) return slide;
		const distance = Math.hypot(x + width / 2 - centerX, y + height / 2 - centerY);
		if (distance < nearestDistance) {
			nearest = slide;
			nearestDistance = distance;
		}
	}
	return nearest;
}

function overlaps(a: SceneRect, b: SceneRect) {
	return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}
