import { describe, expect, it } from 'vitest';
import { buildDeck } from './deck';
import { playTimeMs } from './play-time';
import { animated, frame, step } from './testing/scene-fixtures';

const slides = buildDeck([
	frame('one'),
	animated('a', 'one', step('a', { durationMs: 700 })),
	frame('two', { x: 2000 }, { transition: 'fade', transitionMs: 500 }),
]);

describe('playTimeMs', () => {
	it("counts a click's steps", () => {
		expect(
			playTimeMs(slides, { slideIndex: 0, clickIndex: 0 }, { slideIndex: 0, clickIndex: 1 }),
		).toBe(700);
	});

	it("counts a new slide's arrival", () => {
		expect(
			playTimeMs(slides, { slideIndex: 0, clickIndex: 1 }, { slideIndex: 1, clickIndex: 0 }),
		).toBe(500);
	});
});
