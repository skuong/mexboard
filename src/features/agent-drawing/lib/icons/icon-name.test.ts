import { describe, expect, it } from 'vitest';
import { formatIconName, parseIconName } from './icon-name';

describe('parseIconName', () => {
	it('splits a name into its source and the rest', () => {
		expect(parseIconName('lucide:zap')).toEqual({ source: 'lucide', name: 'zap' });
		expect(parseIconName('thesvg:github/wordmark')?.name).toBe('github/wordmark');
		expect(parseIconName('library: Cat: asleep')).toEqual({
			source: 'library',
			name: 'Cat: asleep',
		});
	});

	it('refuses a name without a source it knows', () => {
		for (const text of ['zap', 'mdi:home', 'lucide:', '']) expect(parseIconName(text)).toBeNull();
	});

	it('reads back what formatIconName wrote', () => {
		expect(parseIconName(formatIconName('library', 'Stick man'))?.name).toBe('Stick man');
	});
});
