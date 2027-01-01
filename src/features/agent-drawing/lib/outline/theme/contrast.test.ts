import { describe, expect, it } from 'vitest';
import { contrastBetween, mostReadableOn } from './contrast';

describe('contrastBetween', () => {
	it('goes from 1 for the same color to 21 for black on white', () => {
		expect(contrastBetween('#777777', '#777')).toBe(1);
		expect(contrastBetween('#000', '#ffffff')).toBeCloseTo(21);
	});

	it('gives nothing for a color it cannot read', () => {
		expect(contrastBetween('transparent', '#ffffff')).toBeNull();
	});
});

describe('mostReadableOn', () => {
	it('picks the color that stands out most', () => {
		expect(mostReadableOn('#1971c2', ['#1e1e1e', '#ffffff'])).toBe('#ffffff');
	});
});
