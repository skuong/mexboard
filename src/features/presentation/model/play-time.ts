import type { DeckSlide } from './deck';
import type { DeckPosition } from './deck-position';
import { clickDurationMs } from './slide-clicks';

/**
 * How long the room watches things move after arriving at a position: the
 * slide's own arrival when it is new, then the click's steps.
 */
export function playTimeMs(
	slides: readonly DeckSlide[],
	from: DeckPosition,
	to: DeckPosition,
): number {
	const slide = slides[to.slideIndex];
	if (!slide) return 0;
	const arrives = from.slideIndex !== to.slideIndex && slide.settings.transition !== 'cut';
	const arrival = arrives ? slide.settings.transitionMs : 0;
	const click = slide.clicks[to.clickIndex];
	return arrival + (click ? clickDurationMs(click) : 0);
}
