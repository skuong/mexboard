import { describe, expect, it } from 'vitest';
import { pictureFrom } from './read-picture';
import { svgNode } from './testing/svg-node';

const drawn = (...children: ReturnType<typeof svgNode>[]) =>
	pictureFrom(svgNode('svg', {}, children));
const square = { x: 10, y: 20, width: 30, height: 30 };

describe('pictureFrom', () => {
	it('keeps rectangles and circles as shapes that people can edit', () => {
		const { shapes } = drawn(
			svgNode('rect', { ...square, rx: 3 }),
			svgNode('circle', { cx: 50, cy: 50, r: 10 }),
		);
		expect(shapes.map(({ shape }) => shape)).toMatchObject([
			{ kind: 'rectangle', x: 10, y: 20, width: 30, height: 30, cornerRadius: 3 },
			{ kind: 'ellipse', x: 40, y: 40, width: 20, height: 20 },
		]);
	});

	it('turns a tilted rectangle into a closed line', () => {
		const { shapes, bounds } = drawn(
			svgNode('g', { transform: 'translate(100 0)' }, [
				svgNode('rect', { width: 20, height: 10, transform: 'rotate(90)' }),
			]),
		);
		const [{ shape }] = shapes as [(typeof shapes)[number]];
		expect(shape.kind === 'line' && shape.points.length).toBe(5);
		expect(bounds.x).toBeCloseTo(90);
		expect(bounds.height).toBeCloseTo(20);
	});

	it('closes a filled path, so its fill shows', () => {
		const { shapes } = drawn(svgNode('path', { d: 'M0 0H10V10', fill: 'accent' }));
		expect(shapes[0]?.shape).toMatchObject({
			fill: 'accent',
			points: [
				[0, 0],
				[10, 0],
				[10, 10],
				[0, 0],
			],
		});
	});

	it('fills a shape without colors with ink, and leaves one with only a stroke empty', () => {
		const { shapes } = drawn(
			svgNode('rect', square),
			svgNode('rect', { ...square, stroke: 'accent', 'stroke-width': 2 }),
		);
		expect(shapes[0]?.shape.fill).toBe('ink');
		expect(shapes[1]?.shape).toMatchObject({ stroke: 'accent', lineWidth: 2 });
		expect(shapes[1]?.shape.fill).toBeUndefined();
	});

	it('hands the colors of a group and the names of every group around it to its shapes', () => {
		const roof = svgNode('g', { id: 'roof', fill: 'deep' }, [svgNode('rect', square)]);
		const { shapes } = drawn(svgNode('g', { id: 'house' }, [roof]));
		expect(shapes[0]).toMatchObject({ partIds: ['house', 'roof'], shape: { fill: 'deep' } });
	});

	it.each([
		['text', svgNode('text', {}), '<text>'],
		['gradients', svgNode('rect', { ...square, fill: 'url(#sky)' }), 'gradient'],
		['nothing at all', svgNode('g'), 'no shapes'],
	])('refuses a picture with %s', (_, node, reason) => {
		expect(() => drawn(node)).toThrow(reason);
	});
});
