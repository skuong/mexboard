import { describe, expect, it } from 'vitest';
import { buildDeck } from '../../../model/deck';
import { animated, frame, step } from '../../../model/testing/scene-fixtures';
import { positionAfter, positionFromHash, slideHash } from './deck-navigation';

const slides = buildDeck([
	frame('one'),
	animated('a', 'one', step('a')),
	frame('two', { x: 2000 }),
	frame('three', { x: 4000 }),
]);

describe('positionAfter', () => {
	it('moves through clicks, then slides', () => {
		const start = { slideIndex: 0, clickIndex: 0 };
		expect(positionAfter(slides, start, 'next')).toEqual({ slideIndex: 0, clickIndex: 1 });
		expect(positionAfter(slides, { slideIndex: 1, clickIndex: 0 }, 'previous')).toEqual({
			slideIndex: 0,
			clickIndex: 1,
		});
	});

	it('jumps to the start and to the very end', () => {
		const middle = { slideIndex: 1, clickIndex: 0 };
		expect(positionAfter(slides, middle, 'first')).toEqual({ slideIndex: 0, clickIndex: 0 });
		expect(positionAfter(slides, middle, 'last')).toEqual({ slideIndex: 2, clickIndex: 0 });
	});
});

describe('slide addresses', () => {
	it('round-trips a slide number', () => {
		const hash = slideHash({ slideIndex: 2, clickIndex: 0 });
		expect(hash).toBe('#3');
		expect(positionFromHash(slides, hash)).toEqual({ slideIndex: 2, clickIndex: 0 });
	});

	it('opens on a slide that exists', () => {
		expect(positionFromHash(slides, '')).toEqual({ slideIndex: 0, clickIndex: 0 });
		expect(positionFromHash(slides, '#99')).toEqual({ slideIndex: 2, clickIndex: 0 });
	});
});
