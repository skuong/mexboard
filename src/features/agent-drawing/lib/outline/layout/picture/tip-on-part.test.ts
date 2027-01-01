import { describe, expect, it } from 'vitest';
import { pictureFrom } from '../../picture/read-picture';
import { svgNode } from '../../picture/testing/svg-node';
import { tipOnPart } from './tip-on-part';

const shapesOf = (...nodes: ReturnType<typeof svgNode>[]) =>
	pictureFrom(svgNode('svg', {}, nodes)).shapes;
const wall = svgNode('rect', { id: 'wall', width: 200, height: 100 });

describe('tipOnPart', () => {
	it('starts inside the part, near the side of the label', () => {
		expect(tipOnPart('wall', 'left', shapesOf(wall))).toEqual([26, 50]);
		expect(tipOnPart('wall', 'right', shapesOf(wall))).toEqual([174, 50]);
	});

	it('moves up when something covers the middle of the part', () => {
		const shelf = svgNode('rect', { y: 45, width: 200, height: 10 });
		expect(tipOnPart('wall', 'left', shapesOf(wall, shelf))).toEqual([26, 38]);
	});

	it('starts on the line of a part that has no fill', () => {
		const pipe = svgNode('line', { id: 'pipe', x1: 30, y1: 0, x2: 30, y2: 80, stroke: 'ink' });
		expect(tipOnPart('pipe', 'right', shapesOf(pipe))).toEqual([30, 40]);
	});

	it('starts on a level line, which no height crosses', () => {
		const shelf = svgNode('line', { id: 'shelf', x1: 10, y1: 40, x2: 90, y2: 40, stroke: 'ink' });
		expect(tipOnPart('shelf', 'right', shapesOf(shelf))[1]).toBe(40);
	});
});
