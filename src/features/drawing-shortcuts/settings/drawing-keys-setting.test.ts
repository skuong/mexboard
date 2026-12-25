import { describe, expect, it } from 'vitest';
import { drawingKeysSetting } from './drawing-keys-setting';

const { defaultValue, parse } = drawingKeysSetting;

describe('the saved drawing keys', () => {
	it('starts on the standard keys', () => {
		expect(defaultValue.preset).toBe('standard');
	});

	it('reads what it saved', () => {
		const saved = {
			...defaultValue,
			preset: 'leftHand',
			changes: { standard: {}, leftHand: { draw: '[Digit4]', undo: null } },
		};
		expect(parse(saved)).toEqual(saved);
	});

	it('leaves out commands this version does not have', () => {
		const changes = { standard: {}, leftHand: { stickyNote: '[KeyV]', draw: '[Digit4]' } };
		expect(parse({ ...defaultValue, changes })?.changes.leftHand).toEqual({ draw: '[Digit4]' });
	});

	it('ignores anything else', () => {
		expect(parse('leftHand')).toBeUndefined();
		expect(parse({ preset: 'rightHand' })).toBeUndefined();
	});
});
