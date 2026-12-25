import { describe, expect, it } from 'vitest';
import { isSameKey } from './binding';
import type { DrawingKeys, KeyChanges, Preset } from './drawing-keys';
import { handledKeys } from './handled-keys';

const keysOf = (preset: Preset, changes: KeyChanges = {}): DrawingKeys => ({
	preset,
	changes: { standard: {}, leftHand: {}, [preset]: changes },
});
/** What Mexboard does with a key: a command, null for nothing, undefined when Excalidraw gets it. */
const commandOn = (keys: DrawingKeys, binding: string) =>
	handledKeys(keys, 'drawing').find((handled) => isSameKey(handled.binding, binding))?.command;

describe('the keys Mexboard handles in the Draw window', () => {
	it("leaves Excalidraw's own keys alone in the standard preset", () => {
		const standard = keysOf('standard');
		for (const key of ['P', 'V', 'E', 'Shift+S', 'Mod+Z', 'Delete', '4'])
			expect(commandOn(standard, key)).toBeUndefined();
		expect(commandOn(standard, 'F5')).toBe('present');
	});

	it('moves a standard key, and leaves nothing on the old one', () => {
		const changed = keysOf('standard', { draw: '[Digit4]', undo: '[KeyZ]' });
		expect(commandOn(changed, '4')).toBe('draw');
		expect(commandOn(changed, 'P')).toBeNull();
		expect(commandOn(changed, 'Z')).toBe('undo');
		// Ctrl+Z undoes everywhere, so it stays as well.
		expect(commandOn(changed, 'Mod+Z')).toBeUndefined();
	});

	it('takes the whole left half in the left-hand preset, used or not', () => {
		const leftHand = keysOf('leftHand');
		expect(commandOn(leftHand, 'D')).toBe('draw');
		expect(commandOn(leftHand, 'Space+F')).toBe('nextSlide');
		expect(commandOn(leftHand, 'V')).toBeNull();
		expect(commandOn(leftHand, 'Space+B')).toBeNull();
		expect(commandOn(leftHand, 'P')).toBeUndefined();
		expect(commandOn(leftHand, 'Shift+1')).toBeUndefined();
	});

	it('always takes F5, which would reload the window', () => {
		expect(commandOn(keysOf('standard', { present: null }), 'F5')).toBeNull();
	});
});
