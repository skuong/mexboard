import type { DeckSlide } from './deck';

export function isSameDeck(a: readonly DeckSlide[], b: readonly DeckSlide[]): boolean {
	return a.length === b.length && JSON.stringify(a) === JSON.stringify(b);
}
