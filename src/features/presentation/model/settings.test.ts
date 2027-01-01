import { describe, expect, it } from 'vitest';
import { type BuildEffect, readBuildStep, withBuildStep } from './build-step';
import { stepLabel } from './element-label';
import { DEFAULT_SLIDE_SETTINGS, readSlideSettings, withSlideSettings } from './slide-settings';
import { element, step } from './testing/scene-fixtures';

describe('slide settings', () => {
	it('falls back field by field when stored values are wrong', () => {
		const frame = { customData: { mexboardSlide: { transition: 'spin', notes: 'Hello' } } };
		expect(readSlideSettings(frame)).toEqual({ ...DEFAULT_SLIDE_SETTINGS, notes: 'Hello' });
	});

	it('refuses a springy transition, which would show what is around the slide', () => {
		const frame = { customData: { mexboardSlide: { transitionEasing: 'spring' } } };
		expect(readSlideSettings(frame).transitionEasing).toBe('automatic');
	});

	it('drops formatted notes that are not a document', () => {
		const frame = { customData: { mexboardSlide: { notes: 'Hi', richNotes: '<b>Hi</b>' } } };
		expect(readSlideSettings(frame).richNotes).toBeNull();
	});

	it('keeps other custom data when settings change', () => {
		const frame = { customData: { other: 1 } };
		expect(withSlideSettings(frame, { hidden: true })).toEqual({
			other: 1,
			mexboardSlide: { ...DEFAULT_SLIDE_SETTINGS, hidden: true },
		});
	});
});

describe('build steps', () => {
	it('adds and removes an animation without touching other custom data', () => {
		const withStep = { customData: withBuildStep({ customData: { other: 1 } }, step('s')) };
		expect(readBuildStep(withStep)).toEqual(step('s'));
		expect(withBuildStep(withStep, null)).toEqual({ other: 1 });
	});

	it('plays drawings saved before easing with automatic easing', () => {
		const { easing: _easing, ...savedBefore } = step('s');
		expect(readBuildStep({ customData: { mexboardBuild: savedBefore } })?.easing).toBe('automatic');
	});

	it('is springy only for effects that move or grow', () => {
		const easingOf = (effect: BuildEffect) =>
			readBuildStep({ customData: { mexboardBuild: step('s', { effect, easing: 'spring' }) } })
				?.easing;
		expect(easingOf('rise')).toBe('spring');
		expect(easingOf('sketchIn')).toBe('automatic');
	});
});

describe('stepLabel', () => {
	it('uses the text, or the kind of shape', () => {
		expect(stepLabel([element('t', { type: 'text', text: '  Copy\nhere ' })])).toBe('Copy here');
		expect(stepLabel([element('r'), element('e', { type: 'ellipse' })])).toBe(
			'Rectangle and 1 more',
		);
	});
});
