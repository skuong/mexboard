import { describe, expect, it } from 'vitest';
import { stepSelection } from '@/features/clipboard/utils/step-selection';

describe('stepSelection', () => {
	const ids = [7, 5, 3];

	it('starts at the top when nothing is selected', () => {
		expect(stepSelection(ids, null, 'next')).toBe(7);
		expect(stepSelection(ids, null, 'previous')).toBe(7);
	});

	it('moves one item down or up', () => {
		expect(stepSelection(ids, 7, 'next')).toBe(5);
		expect(stepSelection(ids, 3, 'previous')).toBe(5);
	});

	it('stays on the first and last items', () => {
		expect(stepSelection(ids, 7, 'previous')).toBe(7);
		expect(stepSelection(ids, 3, 'next')).toBe(3);
	});

	it('starts over when the selected item left the list', () => {
		expect(stepSelection(ids, 99, 'next')).toBe(7);
	});

	it('has nothing to select in an empty list', () => {
		expect(stepSelection([], null, 'next')).toBeNull();
	});
});
