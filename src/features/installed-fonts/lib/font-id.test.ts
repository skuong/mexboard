import { expect, it } from 'vitest';
import { fontIdOf, isInstalledFontId } from './font-id';

it('gives a font the same number everywhere, or saved drawings lose it', () => {
	expect(fontIdOf('Kantumruy Pro')).toBe(1772153652);
	expect(fontIdOf('KANTUMRUY PRO')).toBe(fontIdOf('Kantumruy Pro'));
});

it('tells installed fonts from the ones Excalidraw numbers', () => {
	expect(isInstalledFontId(fontIdOf('Battambang'))).toBe(true);
	expect(isInstalledFontId(5)).toBe(false);
});
