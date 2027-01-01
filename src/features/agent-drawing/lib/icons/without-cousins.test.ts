import { describe, expect, it } from 'vitest';
import { withoutCousins } from './without-cousins';

describe('withoutCousins', () => {
	it('lets one icon stand for its variations, which leaves room for other ideas', () => {
		expect(withoutCousins(['bug', 'bug-off', 'bug-play', 'shield'])).toEqual(['bug', 'shield']);
		expect(withoutCousins(['circle-check', 'check'])).toEqual(['circle-check', 'check']);
	});

	it('keeps names that only share a beginning', () => {
		expect(withoutCousins(['car', 'card'])).toEqual(['car', 'card']);
	});
});
