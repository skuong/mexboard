import { describe, expect, it } from 'vitest';
import { readBuildStep, withBuildStep } from './build-step';
import { stepLabel } from './element-label';
import { DEFAULT_SLIDE_SETTINGS, readSlideSettings, withSlideSettings } from './slide-settings';
import { element, step } from './testing/scene-fixtures';

describe('slide settings', () => {
	it('falls back field by field when stored values are wrong', () => {
		const frame = { customData: { mexboardSlide: { transition: 'spin', notes: 'Hello' } } };
		expect(readSlideSettings(frame)).toEqual({ ...DEFAULT_SLIDE_SETTINGS, notes: 'Hello' });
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
});

describe('stepLabel', () => {
	it('uses the text, or the kind of shape', () => {
		expect(stepLabel([element('t', { type: 'text', text: '  Copy\nhere ' })])).toBe('Copy here');
		expect(stepLabel([element('r'), element('e', { type: 'ellipse' })])).toBe(
			'Rectangle and 1 more',
		);
	});
});
