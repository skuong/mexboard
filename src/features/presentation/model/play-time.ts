import type { DeckSlide } from './deck';
import type { DeckPosition } from './deck-position';
import { clickDurationMs } from './slide-clicks';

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
