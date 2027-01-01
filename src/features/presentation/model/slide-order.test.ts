import type { ExcalidrawFrameLikeElement } from '@excalidraw/excalidraw/element/types';
import { describe, expect, it } from 'vitest';
import { sortSlideFrames } from './slide-order';
import { frame } from './testing/scene-fixtures';

const sortedIds = (...frames: ReturnType<typeof frame>[]) =>
	sortSlideFrames(frames as ExcalidrawFrameLikeElement[]).map(({ id }) => id);

describe('sortSlideFrames', () => {
	it('reads the canvas row by row, and forgives frames that are a little out of line', () => {
		expect(
			sortedIds(
				frame('below', { x: 0, y: 1000 }),
				frame('right', { x: 2000, y: 0 }),
				frame('left but lower', { x: 0, y: 400 }),
			),
		).toEqual(['left but lower', 'right', 'below']);
	});

	it('puts frames without a saved place after the ones that have one', () => {
		expect(
			sortedIds(
				frame('new', { x: 0 }),
				frame('second', { x: 2000 }, { order: 1 }),
				frame('first', { x: 4000 }, { order: 0 }),
			),
		).toEqual(['first', 'second', 'new']);
	});
});
