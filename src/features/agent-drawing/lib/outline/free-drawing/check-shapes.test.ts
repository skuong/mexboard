import { describe, expect, it } from 'vitest';
import type { DrawnShape_Serialize } from '@/bindings';
import { shapesProblem } from './check-shapes';

const area = { x: 0, y: 0, width: 100, height: 100 };
const problemWith = (...shapes: DrawnShape_Serialize[]) =>
	shapesProblem({ key: 'a', title: 'A claim', shapes });

describe('shapesProblem', () => {
	it('accepts shapes that have all they need', () => {
		const app: DrawnShape_Serialize = { kind: 'rectangle', id: 'app', ...area };
		const database: DrawnShape_Serialize = { kind: 'ellipse', id: 'database', ...area };
		const arrow: DrawnShape_Serialize = { kind: 'arrow', from: 'app', to: 'database' };
		expect(problemWith(app, database, arrow, { kind: 'title', x: 100, y: 80 })).toBeNull();
	});

	it('names the shape and every field that is missing', () => {
		const problem = problemWith({ kind: 'rectangle', ...area }, { kind: 'text', id: 'note', x: 5 });
		expect(problem).toBe('shape 2, the text "note", needs y, text.');
	});

	it('says which id an arrow is looking for', () => {
		const problem = problemWith({ kind: 'arrow', from: 'app', points: [[0, 0]] });
		expect(problem).toContain('tied to "app", and no shape has that id');
	});

	it('refuses two shapes with one id, and a path of one point', () => {
		const twice: DrawnShape_Serialize = { kind: 'ellipse', id: 'dot', ...area };
		expect(problemWith(twice, twice)).toContain('two shapes have the id "dot"');
		expect(problemWith({ kind: 'line', points: [[0, 0]] })).toContain('needs two points or more');
	});

	it('accepts hex colors and the theme words, and lists the words for any other', () => {
		const box: DrawnShape_Serialize = { kind: 'rectangle', ...area };
		expect(problemWith({ ...box, fill: '#2f9e44', stroke: 'accent' })).toBeNull();
		expect(problemWith({ ...box, fill: 'blurple' })).toContain('Use ink, muted, accent');
	});

	it('refuses to place a title the slide does not have', () => {
		const shapes: DrawnShape_Serialize[] = [{ kind: 'title', x: 0, y: 0 }];
		expect(shapesProblem({ key: 'a', shapes })).toContain('needs the slide to have a title');
	});
});
