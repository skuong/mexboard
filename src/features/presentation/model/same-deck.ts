import type { DeckSlide } from './deck';

/**
 * Whether two decks have the same slides with the same contents, so a scene
 * change that leaves the deck alone, such as a stroke being drawn, keeps the
 * old deck and nothing that shows slides draws again.
 */
export function isSameDeck(a: readonly DeckSlide[], b: readonly DeckSlide[]): boolean {
	return a.length === b.length && JSON.stringify(a) === JSON.stringify(b);
}
