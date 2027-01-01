import { describe, expect, it } from 'vitest';
import { element } from '@/features/presentation/model/testing/scene-fixtures';
import { withOutlinePart } from '../outline-part';
import { deckTheme } from './deck-theme';

const nightSlide = element('slide', {
	customData: withOutlinePart({}, { slideKey: 'a', role: 'slide', theme: 'night' }),
});

describe('deckTheme', () => {
	it('draws a new deck as a sketch', () => {
		expect(deckTheme([], undefined)).toBe('sketch');
	});

	it('keeps the theme the deck has when the outline names none', () => {
		expect(deckTheme([element('by-hand'), nightSlide], null)).toBe('night');
	});

	it('follows the outline when it names another theme', () => {
		expect(deckTheme([nightSlide], 'poster')).toBe('poster');
	});
});
