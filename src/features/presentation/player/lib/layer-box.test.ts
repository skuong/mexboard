import { describe, expect, it } from 'vitest';
import {
	boxAround,
	type LayerBox,
	looksTheSame,
	mapRect,
	sharpBox,
	transformBetween,
} from './layer-box';

const layer = (innerHTML: string, x = 0): LayerBox => ({
	node: { innerHTML } as HTMLElement,
	rect: { x, y: 0, width: 100, height: 50 },
	opacity: 1,
	morphId: 'box',
});

describe('looksTheSame', () => {
	const onSlide = { x: 0, y: 0, width: 100, height: 50 };
	const drawn = layer('<path d="M0.2 1 C3 4, 5 6, 7 8" fill="red"></path>');

	it('sees through the small differences of a line drawn by hand twice', () => {
		const drawnAgain = layer('<path d="M0.1 2 C3 4, 5.5 6, 7 -8e-7" fill="red"></path>');
		expect(looksTheSame(drawn, drawnAgain, onSlide)).toBe(true);
	});

	it('notices another color, shape or place', () => {
		const blue = layer('<path d="M0.2 1 C3 4, 5 6, 7 8" fill="blue"></path>');
		const straight = layer('<path d="M0.2 1 L7 8" fill="red"></path>');
		const moved = layer(drawn.node.innerHTML, 40);
		for (const other of [blue, straight, moved]) {
			expect(looksTheSame(drawn, other, onSlide)).toBe(false);
		}
	});
});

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

	it('draws a shape that grows at its largest size', () => {
		const dot = { x: 100, y: 100, width: 4, height: 4 };
		const giant = { x: 0, y: 0, width: 800, height: 800 };
		const box = sharpBox(dot, giant);
		expect(box).toEqual({ x: 100, y: 100, width: 800, height: 800 });
		expect(transformBetween(box, dot)).toBe('translate(0px, 0px) scale(0.005, 0.005)');
		expect(transformBetween(box, giant)).toBe('translate(-100px, -100px) scale(1, 1)');
	});

	it('leaves a shape that shrinks at its own size', () => {
		const giant = { x: 0, y: 0, width: 800, height: 800 };
		expect(sharpBox(giant, { x: 9, y: 9, width: 4, height: 4 })).toEqual(giant);
	});

	it('gives a straight line a side to be drawn in', () => {
		expect(boxAround([10, 20, 110, 20])).toEqual({ x: 10, y: 20, width: 100, height: 1 });
	});

	it('never stretches the thickness of a straight line', () => {
		const line = { x: 0, y: 0, width: 100, height: 1 };
		const slanted = { x: 0, y: 0, width: 200, height: 60 };
		expect(sharpBox(line, slanted)).toEqual({ x: 0, y: 0, width: 200, height: 1 });
	});
});
