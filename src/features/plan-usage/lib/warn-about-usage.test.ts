import { expect, it } from 'vitest';
import { warnAboutUsage } from './warn-about-usage';

it('warns from four fifths of the limit', () => {
	expect(warnAboutUsage(399, 500)).toBeNull();
	expect(warnAboutUsage(400, 500)).toBe('Near the limit.');
	expect(warnAboutUsage(500, 500)).toBe('At the limit.');
});

it('has nothing to warn about without a limit', () => {
	expect(warnAboutUsage(500, null)).toBeNull();
});
