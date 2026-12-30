import { cubicBezier } from 'motion';
import { describe, expect, it } from 'vitest';
import { cssEasing, EASING_CURVES, effectCurve, transitionCurve } from './easing-curve';

describe('effectCurve', () => {
	it('gives each effect the curve that suits it when the easing is automatic', () => {
		expect(effectCurve({ effect: 'rise', easing: 'automatic' })).toBe(EASING_CURVES.easeOut);
		expect(effectCurve({ effect: 'pop', easing: 'automatic' })).toBe(EASING_CURVES.spring);
	});

	it('uses the chosen easing instead', () => {
		expect(effectCurve({ effect: 'pop', easing: 'easeOut' })).toBe(EASING_CURVES.easeOut);
	});
});

describe('transitionCurve', () => {
	it('keeps an automatic fade steady and eases an automatic flight', () => {
		const curveOf = (transition: 'fade' | 'fly') =>
			transitionCurve({ transition, transitionEasing: 'automatic' });
		expect(curveOf('fade')).toBe(EASING_CURVES.linear);
		expect(curveOf('fly')).toBe(EASING_CURVES.easeInOut);
	});

	it('uses the chosen easing instead', () => {
		expect(transitionCurve({ transition: 'morph', transitionEasing: 'easeOut' })).toBe(
			EASING_CURVES.easeOut,
		);
	});
});

describe('EASING_CURVES', () => {
	const at = (easing: keyof typeof EASING_CURVES, progress: number) =>
		cubicBezier(...EASING_CURVES[easing])(progress);

	it('covers more ground early when slowing down, and late when speeding up', () => {
		expect(at('easeOut', 0.3)).toBeGreaterThan(0.6);
		expect(at('easeIn', 0.3)).toBeLessThan(0.25);
		expect(at('linear', 0.3)).toBeCloseTo(0.3);
	});

	it('goes past the end only when springy', () => {
		const steps = Array.from({ length: 99 }, (_, index) => (index + 1) / 100);
		const highest = (easing: keyof typeof EASING_CURVES) =>
			Math.max(...steps.map((progress) => at(easing, progress)));
		expect(highest('spring')).toBeGreaterThan(1.05);
		for (const easing of ['easeInOut', 'easeOut', 'easeIn', 'linear'] as const) {
			expect(highest(easing)).toBeLessThanOrEqual(1);
		}
	});
});

describe('cssEasing', () => {
	it('writes the curve as CSS', () => {
		expect(cssEasing(EASING_CURVES.easeInOut)).toBe('cubic-bezier(0.5, 0, 0.5, 1)');
	});
});
