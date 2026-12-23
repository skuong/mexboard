import { describe, expect, it } from 'vitest';
import { withTimeOnSlide } from './rehearsal-timings';

describe('withTimeOnSlide', () => {
	it('adds up the time on a slide visited twice', () => {
		const once = withTimeOnSlide({}, 1, 1_000, 4_000);
		expect(withTimeOnSlide(once, 1, 10_000, 12_000)).toEqual({ 1: 5_000 });
	});
});
