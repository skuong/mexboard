import { expect, it } from 'vitest';
import { labelsProblem } from './check-picture';
import { pictureFrom } from './picture/read-picture';
import { svgNode } from './picture/testing/svg-node';

const house = pictureFrom(
	svgNode('svg', {}, [
		svgNode('rect', { id: 'wall', width: 10, height: 10 }),
		svgNode('rect', { id: 'door', width: 2, height: 4 }),
	]),
);

it('accepts labels that name parts of the picture', () => {
	expect(labelsProblem(['door', 'wall'], house)).toBeNull();
});

it('lists the parts when a label names one that is missing', () => {
	expect(labelsProblem(['roof'], house)).toBe(
		'the picture has no part with the id "roof". It has: wall, door.',
	);
});

it('refuses two labels for one part, and more labels than fit', () => {
	expect(labelsProblem(['door', 'door'], house)).toContain('two labels');
	expect(labelsProblem(Array(9).fill('door'), house)).toContain('8 labels');
});
