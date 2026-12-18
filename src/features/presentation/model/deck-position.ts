import type { DeckSlide } from './deck';

/**
 * Where a presentation is: which slide, and how many clicks into it.
 * Click 0 is the slide as it first appears, after its automatic steps.
 */
export type DeckPosition = {
	slideIndex: number;
	clickIndex: number;
};

export const START_POSITION: DeckPosition = { slideIndex: 0, clickIndex: 0 };

export function lastClickIndex(slide: DeckSlide): number {
	return slide.clicks.length - 1;
}

export function nextPosition(slides: readonly DeckSlide[], position: DeckPosition): DeckPosition {
	const slide = slides[position.slideIndex];
	if (!slide) return position;
	if (position.clickIndex < lastClickIndex(slide)) {
		return { ...position, clickIndex: position.clickIndex + 1 };
	}
	if (position.slideIndex < slides.length - 1) {
		return { slideIndex: position.slideIndex + 1, clickIndex: 0 };
	}
	return position;
}

export function previousPosition(
	slides: readonly DeckSlide[],
	position: DeckPosition,
): DeckPosition {
	if (position.clickIndex > 0) return { ...position, clickIndex: position.clickIndex - 1 };
	const previous = slides[position.slideIndex - 1];
	if (!previous) return position;
	return { slideIndex: position.slideIndex - 1, clickIndex: lastClickIndex(previous) };
}

export function slideStartPosition(slides: readonly DeckSlide[], slideIndex: number): DeckPosition {
	const clamped = Math.min(Math.max(slideIndex, 0), Math.max(slides.length - 1, 0));
	return { slideIndex: clamped, clickIndex: 0 };
}

export function isSamePosition(a: DeckPosition, b: DeckPosition): boolean {
	return a.slideIndex === b.slideIndex && a.clickIndex === b.clickIndex;
}
