import { describe, expect, it } from 'vitest';
import { pathStrokes } from './path-strokes';

describe('pathStrokes', () => {
	it('keeps straight pieces in one stroke with crisp corners', () => {
		expect(pathStrokes('M2 2h2v2')).toEqual([
			{
				points: [
					[2, 2],
					[4, 2],
					[4, 4],
				],
				curved: false,
			},
		]);
	});

	it('starts a new stroke where a line turns into a curve at a corner', () => {
		const strokes = pathStrokes('M2 10h2C4 6 8 6 8 10');
		expect(strokes.map(({ curved }) => curved)).toEqual([false, true]);
		expect(strokes[1]?.points[0]).toEqual([4, 10]);
	});

	it('reads a line too short to see as a dot', () => {
		expect(pathStrokes('M12 18h.01')).toEqual([{ points: [[12, 18]], curved: false }]);
	});

	it('reads arcs whose flags run into the next number', () => {
		const [stroke] = pathStrokes('M2 2a2 2 0 012 2');
		expect(stroke?.points.at(-1)?.map(Math.round)).toEqual([4, 4]);
	});

	it('closes a shape back at its start', () => {
		const [stroke] = pathStrokes('M2 2h2v2z');
		expect(stroke?.points.at(-1)).toEqual([2, 2]);
	});
});
