import { describe, expect, it } from 'vitest';
import { zoomRectAround } from './zoom-rect';

const slide = { x: 0, y: 0, width: 1600, height: 900 };

describe('zoomRectAround', () => {
	it('centers half the slide on the point', () => {
		expect(zoomRectAround({ x: 800, y: 450 }, slide)).toEqual({
			x: 400,
			y: 225,
			width: 800,
			height: 450,
		});
	});

	it('stays inside the slide near its corner', () => {
		expect(zoomRectAround({ x: 10, y: 890 }, slide)).toEqual({
			x: 0,
			y: 450,
			width: 800,
			height: 450,
		});
	});
});
