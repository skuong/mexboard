import type { SharedPresentationState } from '../present/lib/presentation-events';
import type { DeckSlide } from './deck';
import {
	type DeckPosition,
	isSamePosition,
	nextPosition,
	previousPosition,
	slideStartPosition,
} from './deck-position';

/** Moving on lifts the black screen and the zoom. Ink stays until the slide changes. */
function moveTo(shared: SharedPresentationState, position: DeckPosition): SharedPresentationState {
	const sameSlide = position.slideIndex === shared.position.slideIndex;
	return {
		...shared,
		position,
		blackout: false,
		ink: sameSlide ? shared.ink : [],
		zoom: null,
		ended: false,
	};
}

/** The next click or slide; past the last click, the end screen. */
export function movedForward(
	shared: SharedPresentationState,
	slides: readonly DeckSlide[],
): SharedPresentationState {
	if (shared.ended) return shared;
	const next = nextPosition(slides, shared.position);
	if (isSamePosition(next, shared.position))
		return { ...moveTo(shared, shared.position), ended: true };
	return moveTo(shared, next);
}

/** The click or slide before; from the end screen, back to the last click. */
export function movedBack(
	shared: SharedPresentationState,
	slides: readonly DeckSlide[],
): SharedPresentationState {
	if (shared.ended) return moveTo(shared, shared.position);
	return moveTo(shared, previousPosition(slides, shared.position));
}

export function movedToSlide(
	shared: SharedPresentationState,
	slides: readonly DeckSlide[],
	slideIndex: number,
): SharedPresentationState {
	return moveTo(shared, slideStartPosition(slides, slideIndex));
}
