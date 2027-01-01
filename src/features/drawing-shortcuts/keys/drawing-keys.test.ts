import { describe, expect, it } from 'vitest';
import { COMMAND_IDS, type CommandId, getCommand } from '../commands';
import {
	commandUsing,
	currentKey,
	type DrawingKeys,
	PRESET_IDS,
	withChanges,
} from './drawing-keys';

const leftHand = (changes: DrawingKeys['changes']['leftHand'] = {}): DrawingKeys => ({
	preset: 'leftHand',
	changes: { standard: {}, leftHand: changes },
});

describe('drawing keys', () => {
	it.each(PRESET_IDS)('gives no key of the %s preset to two commands in one place', (preset) => {
		const keys: DrawingKeys = { preset, changes: { standard: {}, leftHand: {} } };
		const shared = COMMAND_IDS.filter((id) => {
			const key = currentKey(keys, id);
			return key !== null && commandUsing(keys, key, id) !== null;
		});
		expect(shared).toEqual([]);
	});

	it('gives every command a key in the left-hand preset', () => {
		const missing = COMMAND_IDS.filter((id: CommandId) => getCommand(id).leftHand === null);
		expect(missing).toEqual([]);
	});

	it('knows a letter and its place on the keyboard as the same key', () => {
		expect(commandUsing(leftHand(), 'E', 'draw')).toBe('eraser');
		expect(commandUsing(leftHand(), 'Space+E', 'draw')).toBe('zoomIn');
	});

	it('lets drawing and presenting use the same key', () => {
		expect(commandUsing(leftHand(), '[KeyB]', 'draw')).toBe('bringForward');
		expect(commandUsing(leftHand(), '[KeyB]', 'nextStep')).toBe('blackScreen');
	});

	it('keeps only what differs from the preset', () => {
		const keys = leftHand({ draw: '[Digit4]', undo: null });
		expect(withChanges(keys, { draw: '[KeyD]' })).toEqual({ undo: null });
		expect(withChanges(keys, { eraser: '[KeyV]' })).toEqual({
			draw: '[Digit4]',
			undo: null,
			eraser: '[KeyV]',
		});
	});
});
