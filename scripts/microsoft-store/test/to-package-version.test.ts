import { describe, expect, it } from 'vitest';
import { toPackageVersion } from '../to-package-version.ts';

describe('toPackageVersion', () => {
	it.each([
		'1.46.0',
		'1.46.0-beta.3',
	])('gives %s four numbers and leaves the last to the Store', (version) => {
		expect(toPackageVersion(version)).toBe('1.46.0.0');
	});

	it('refuses a version that the Store could not read', () => {
		expect(() => toPackageVersion('v1.46')).toThrow('"v1.46" is not a version like 1.46.0.');
	});
});
