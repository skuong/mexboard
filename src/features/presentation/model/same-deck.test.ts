import { describe, expect, it } from 'vitest';
import type { DeckSlide } from './deck';
import { isSameDeck } from './same-deck';
import { DEFAULT_SLIDE_SETTINGS } from './slide-settings';

const slide = (frameId: string, elementIds: string[] = []): DeckSlide => ({
	frameId,
	name: frameId,
	rect: { x: 0, y: 0, width: 1600, height: 900 },
	settings: DEFAULT_SLIDE_SETTINGS,
	clicks: [],
	elementIds,
});

describe('isSameDeck', () => {
	it('sees two builds of the same deck as the same', () => {
		expect(isSameDeck([slide('a', ['x'])], [slide('a', ['x'])])).toBe(true);
	});

	it('sees a new shape on a slide as a change', () => {
		expect(isSameDeck([slide('a', ['x'])], [slide('a', ['x', 'y'])])).toBe(false);
	});

	it('sees a new slide as a change', () => {
		expect(isSameDeck([slide('a')], [slide('a'), slide('b')])).toBe(false);
	});
});
