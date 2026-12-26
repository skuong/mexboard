import type { DeckSlide } from '../../model/deck';

export function presentedNumbers(slides: readonly DeckSlide[]): Map<string, number | null> {
	let shown = 0;
	return new Map(slides.map((slide) => [slide.frameId, slide.settings.hidden ? null : ++shown]));
}

/** The first entry is what shows when the slide arrives, before any click. */
export const clickCount = (slide: DeckSlide) => slide.clicks.length - 1;
