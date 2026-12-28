import { describe, expect, it } from 'vitest';
import { lucideShapes } from './lucide-shapes';

const ink = { strokeColor: '#1971c2', strokeWidth: 2 };
const square = { x: 100, y: 50, size: 48 };

describe('lucideShapes', () => {
	it('scales a circle from the 24 px grid into the square', () => {
		const circle = { tag: 'circle', attributes: { cx: '12', cy: '12', r: '10' } };
		expect(lucideShapes([circle], square, ink)).toMatchObject([
			{ type: 'ellipse', x: 104, y: 54, width: 40, height: 40, strokeColor: '#1971c2' },
		]);
	});

	it('draws a very round rectangle as lines, which Excalidraw can round enough', () => {
		const rectangle = (rx: string) => ({
			tag: 'rect',
			attributes: { x: '2', y: '6', width: '20', height: '12', rx },
		});
		const typesOf = (rx: string) =>
			lucideShapes([rectangle(rx)], square, ink).map(({ type }) => type);
		expect(typesOf('2')).toEqual(['rectangle']);
		expect(new Set(typesOf('6'))).toEqual(new Set(['line']));
	});
});
