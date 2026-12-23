import { describe, expect, it } from 'vitest';
import { describeLastUsed } from './describe-last-used';

const TODAY = new Date(2026, 11, 23, 21, 30);

describe('describeLastUsed', () => {
	it('says today and yesterday in words', () => {
		expect(describeLastUsed('2026-12-23', TODAY)).toBe('today');
		expect(describeLastUsed('2026-12-22', TODAY)).toBe('yesterday');
	});

	it('gives the date for older days', () => {
		expect(describeLastUsed('2026-12-01', TODAY)).toBe(
			new Date(2026, 11, 1).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }),
		);
	});
});
