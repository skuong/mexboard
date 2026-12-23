import { describe, expect, it } from 'vitest';
import { buildDeck } from './deck';
import { morphGhosts, placeOnSlide } from './morph-ghosts';
import { MORPH_KEY } from './morph-key';
import { element, frame } from './testing/scene-fixtures';

describe('placeOnSlide', () => {
	it('keeps the place in the frame and scales with the frame', () => {
		const from = { x: 0, y: 0, width: 1600, height: 900 };
		const to = { x: 2000, y: 100, width: 800, height: 450 };
		expect(placeOnSlide({ x: 400, y: 200, width: 200, height: 100 }, from, to)).toEqual({
			x: 2200,
			y: 200,
			width: 100,
			height: 50,
		});
	});
});

describe('morphGhosts', () => {
	it("lays each carried shape's old place over the slide it morphs into", () => {
		const elements = [
			frame('a', { x: 0 }),
			frame('b', { x: 2000 }, { transition: 'morph' }),
			element('box', { frameId: 'a', x: 100, y: 100, width: 300, height: 200 }),
			element('copy', {
				frameId: 'b',
				x: 2500,
				y: 300,
				width: 600,
				height: 400,
				customData: { [MORPH_KEY]: 'box' },
			}),
		];
		expect(morphGhosts(elements, buildDeck(elements), 'b')).toEqual([
			{
				from: { x: 2100, y: 100, width: 300, height: 200 },
				to: { x: 2500, y: 300, width: 600, height: 400 },
			},
		]);
	});

	it('leaves out shapes that keep their place and size', () => {
		const elements = [
			frame('a', { x: 0 }),
			frame('b', { x: 2000 }, { transition: 'morph' }),
			element('box', { frameId: 'a', x: 100, y: 100, width: 300, height: 200 }),
			element('copy', {
				frameId: 'b',
				x: 2100,
				y: 100,
				width: 300,
				height: 200,
				customData: { [MORPH_KEY]: 'box' },
			}),
		];
		expect(morphGhosts(elements, buildDeck(elements), 'b')).toEqual([]);
	});

	it('draws nothing for a slide that does not morph', () => {
		const elements = [frame('a', { x: 0 }), frame('b', { x: 2000 })];
		expect(morphGhosts(elements, buildDeck(elements), 'b')).toEqual([]);
	});
});
