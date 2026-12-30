import { describe, expect, it } from 'vitest';
import { boxAround, mapRect, transformBetween } from './layer-box';

describe('layer boxes', () => {
	it('lays a shape of one slide over the same spot of another', () => {
		const from = { x: 0, y: 0, width: 1600, height: 900 };
		const to = { x: 2000, y: 100, width: 800, height: 450 };
		expect(mapRect({ x: 160, y: 90, width: 320, height: 180 }, from, to)).toEqual({
			x: 2080,
			y: 145,
			width: 160,
			height: 90,
		});
	});

	it('moves and scales one box onto another', () => {
		const start = { x: 0, y: 0, width: 100, height: 50 };
		const end = { x: 30, y: 40, width: 200, height: 100 };
		expect(transformBetween(start, end)).toBe('translate(30px, 40px) scale(2, 2)');
	});

	it('keeps the size of a side too thin to measure', () => {
		const line = { x: 0, y: 0, width: 100, height: 0 };
		expect(transformBetween(line, { x: 0, y: 0, width: 50, height: 0 })).toBe(
			'translate(0px, 0px) scale(0.5, 1)',
		);
	});

	it('gives a straight line a side to be drawn in', () => {
		expect(boxAround([10, 20, 110, 20])).toEqual({ x: 10, y: 20, width: 100, height: 1 });
	});
});
