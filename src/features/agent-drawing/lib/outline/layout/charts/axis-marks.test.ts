import { describe, expect, it } from 'vitest';
import { axisMarks } from './axis-marks';

describe('axisMarks', () => {
	it('starts at zero and ends on a round number above the highest value', () => {
		expect(axisMarks([1, 14, 38])).toEqual([0, 10, 20, 30, 40]);
	});

	it('starts near the lowest value when zero would flatten the line', () => {
		expect(axisMarks([36, 39.4])).toEqual([36, 37, 38, 39, 40]);
	});

	it('goes below zero', () => {
		expect(axisMarks([-5, 10])[0]).toBeLessThanOrEqual(-5);
	});

	it('has room for a line that never changes', () => {
		const marks = axisMarks([5, 5]);
		expect(marks[0]).toBeLessThanOrEqual(5);
		expect(marks.at(-1)).toBeGreaterThan(marks[0] ?? 0);
	});
});
