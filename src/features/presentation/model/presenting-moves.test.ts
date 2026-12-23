import { describe, expect, it } from 'vitest';
import type { SharedPresentationState } from '../present/lib/presentation-events';
import { buildDeck } from './deck';
import { movedBack, movedForward, movedToSlide } from './presenting-moves';
import { animated, frame, step } from './testing/scene-fixtures';

const slides = buildDeck([
	frame('one'),
	animated('a', 'one', step('a')),
	frame('two', { x: 2000 }),
]);
const shared = (fields: Partial<SharedPresentationState> = {}): SharedPresentationState => ({
	position: { slideIndex: 0, clickIndex: 0 },
	blackout: false,
	laserOn: false,
	timer: { startedAt: 0, pausedAt: null },
	ink: [],
	zoom: null,
	ended: false,
	...fields,
});
const stroke = { points: [[0, 0] as [number, number]] };

describe('presenting moves', () => {
	it('keeps the ink on the same slide and clears it on the next slide', () => {
		const onClick = movedForward(shared({ ink: [stroke] }), slides);
		expect(onClick.ink).toEqual([stroke]);
		expect(movedForward(onClick, slides).ink).toEqual([]);
	});

	it('zooms back out and lifts the black screen when moving on', () => {
		const moved = movedForward(
			shared({ zoom: { x: 0, y: 0, width: 10, height: 10 }, blackout: true }),
			slides,
		);
		expect(moved).toMatchObject({ zoom: null, blackout: false });
	});

	it('shows the end screen past the last click, and goes back from it', () => {
		const last = shared({ position: { slideIndex: 1, clickIndex: 0 } });
		const ended = movedForward(last, slides);
		expect(ended).toMatchObject({ ended: true, position: last.position });
		expect(movedForward(ended, slides)).toBe(ended);
		expect(movedBack(ended, slides)).toMatchObject({ ended: false, position: last.position });
	});

	it('jumps to the start of a slide', () => {
		expect(movedToSlide(shared(), slides, 1).position).toEqual({ slideIndex: 1, clickIndex: 0 });
	});
});
