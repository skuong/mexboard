import { describe, expect, it } from 'vitest';
import { codeOf, isSameKey, keycapsOf, layerOf } from './binding';

describe('key bindings', () => {
	it('sees a character and its place as the same key', () => {
		expect(isSameKey('D', '[KeyD]')).toBe(true);
		expect(isSameKey('Mod+]', 'Mod+[BracketRight]')).toBe(true);
		expect(isSameKey('D', 'Shift+[KeyD]')).toBe(false);
		expect(isSameKey('D', 'Space+[KeyD]')).toBe(false);
	});

	it('knows the layer of a key', () => {
		expect(layerOf('[KeyD]')).toBe('press');
		expect(layerOf('Shift+S')).toBe('shift');
		expect(layerOf('Space+[KeyE]')).toBe('space');
		expect(layerOf('Mod+D')).toBeNull();
		expect(layerOf('F5')).toBeNull();
	});

	it('draws the keycaps a person sees', () => {
		expect(keycapsOf('Space+[KeyE]')).toEqual(['Space', 'E']);
		expect(keycapsOf('Shift+[KeyR]')).toEqual(['Shift', 'R']);
		expect(keycapsOf('[Backquote]')).toEqual(['`']);
		expect(keycapsOf('Mod+]').pop()).toBe(']');
		expect(codeOf('Space+[KeyE]')).toBe('KeyE');
	});
});
