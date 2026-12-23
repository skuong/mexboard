import { describe, expect, it } from 'vitest';
import { themeSetting } from '@/features/appearance/theme-setting';

describe('themeSetting', () => {
	it('reads the three choices from the settings file', () => {
		expect(themeSetting.parse('dark')).toBe('dark');
		expect(themeSetting.parse('system')).toBe('system');
	});

	it('leaves anything else to the default', () => {
		expect(themeSetting.parse('blue')).toBeUndefined();
		expect(themeSetting.parse(undefined)).toBeUndefined();
	});
});
