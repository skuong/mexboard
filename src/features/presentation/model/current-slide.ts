import type { DeckSlide, SceneRect } from './deck';
import { slideInView, type VisibleScene } from './slide-in-view';

export type CurrentSlideClues = {
	slides: readonly DeckSlide[];
	/** The slide the selection is on. */
	selectedSlideId: string | null;
	/** The slide last picked in the slide rail or grid. */
	pickedSlideId: string | null;
	/** Whether the camera is still on its way to the picked slide. */
	pickIsOnItsWay: boolean;
	view: VisibleScene;
};

/** Once this much of a picked slide shows, it has arrived, and stays current until it scrolls away. */
const SHOWING_ENOUGH = 0.5;

/**
 * The slide being worked on: the selection's slide, else the one picked while
 * the camera is on its way to it or while enough of it shows, else the one the
 * view is on, else the one last picked, else the first.
 */
export function findCurrentSlideId(clues: CurrentSlideClues): string | null {
	const { slides, selectedSlideId, pickedSlideId, pickIsOnItsWay, view } = clues;
	if (selectedSlideId) return selectedSlideId;
	const picked = slides.find((slide) => slide.frameId === pickedSlideId) ?? null;
	if (picked && (pickIsOnItsWay || isShowingEnough(picked.rect, view))) {
		return picked.frameId;
	}
	return slideInView(slides, view)?.frameId ?? picked?.frameId ?? slides[0]?.frameId ?? null;
}

/** Whether at least half of the rect is inside the view. */
export function isShowingEnough(rect: SceneRect, view: VisibleScene): boolean {
	const width = Math.min(rect.x + rect.width, view.x + view.width) - Math.max(rect.x, view.x);
	const height = Math.min(rect.y + rect.height, view.y + view.height) - Math.max(rect.y, view.y);
	if (width <= 0 || height <= 0) return false;
	return (width * height) / Math.max(rect.width * rect.height, 1) >= SHOWING_ENOUGH;
}
