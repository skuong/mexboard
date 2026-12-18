import { describe, expect, it } from 'vitest';
import { buildDeck } from './deck';
import { nextPosition, previousPosition, slideStartPosition } from './deck-position';
import { animated, frame, step } from './testing/scene-fixtures';

const slides = buildDeck([
	frame('one'),
	animated('a', 'one', step('a')),
	frame('two', { x: 2000 }),
]);

describe('deck positions', () => {
	it('steps through clicks, then on to the next slide, and stops at the end', () => {
		const first = { slideIndex: 0, clickIndex: 0 };
		const afterClick = nextPosition(slides, first);
		expect(afterClick).toEqual({ slideIndex: 0, clickIndex: 1 });
		const secondSlide = nextPosition(slides, afterClick);
		expect(secondSlide).toEqual({ slideIndex: 1, clickIndex: 0 });
		expect(nextPosition(slides, secondSlide)).toEqual(secondSlide);
	});

	it('goes back to the last click of the slide before', () => {
		expect(previousPosition(slides, { slideIndex: 1, clickIndex: 0 })).toEqual({
			slideIndex: 0,
			clickIndex: 1,
		});
		expect(previousPosition(slides, { slideIndex: 0, clickIndex: 0 })).toEqual({
			slideIndex: 0,
			clickIndex: 0,
		});
	});

	it('keeps a jump inside the deck', () => {
		expect(slideStartPosition(slides, 9)).toEqual({ slideIndex: 1, clickIndex: 0 });
		expect(slideStartPosition(slides, -2)).toEqual({ slideIndex: 0, clickIndex: 0 });
	});
});
