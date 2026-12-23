import type { DeckSlide } from '../../model/deck';

/** The number each slide shows when presenting, or null for a slide that is skipped. */
export function presentedNumbers(slides: readonly DeckSlide[]): Map<string, number | null> {
	let shown = 0;
	return new Map(slides.map((slide) => [slide.frameId, slide.settings.hidden ? null : ++shown]));
}

/** How many clicks a slide waits for before the next slide. */
export const clickCount = (slide: DeckSlide) => slide.clicks.length - 1;
