import type { DeckSlide, SceneRect } from './deck';
import { slideInView, type VisibleScene } from './slide-in-view';

export type CurrentSlideClues = {
	slides: readonly DeckSlide[];
	selectedSlideId: string | null;
	pickedSlideId: string | null;
	pickIsOnItsWay: boolean;
	view: VisibleScene;
};

const SHOWING_ENOUGH = 0.5;

export function findCurrentSlideId(clues: CurrentSlideClues): string | null {
	const { slides, selectedSlideId, pickedSlideId, pickIsOnItsWay, view } = clues;
	if (selectedSlideId) return selectedSlideId;
	const picked = slides.find((slide) => slide.frameId === pickedSlideId) ?? null;
	if (picked && (pickIsOnItsWay || isShowingEnough(picked.rect, view))) {
		return picked.frameId;
	}
	return slideInView(slides, view)?.frameId ?? picked?.frameId ?? slides[0]?.frameId ?? null;
}

export function isShowingEnough(rect: SceneRect, view: VisibleScene): boolean {
	const width = Math.min(rect.x + rect.width, view.x + view.width) - Math.max(rect.x, view.x);
	const height = Math.min(rect.y + rect.height, view.y + view.height) - Math.max(rect.y, view.y);
	if (width <= 0 || height <= 0) return false;
	return (width * height) / Math.max(rect.width * rect.height, 1) >= SHOWING_ENOUGH;
}
