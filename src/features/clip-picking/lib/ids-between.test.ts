import { describe, expect, it } from 'vitest';
import { idsBetween } from '@/features/clip-picking/lib/ids-between';

const LISTED_IDS = [9, 7, 5, 3];

describe('idsBetween', () => {
	it('goes down the list', () => {
		expect(idsBetween(LISTED_IDS, 7, 3)).toEqual([7, 5, 3]);
	});

	it('goes up the list, so the clips paste in the order the user went', () => {
		expect(idsBetween(LISTED_IDS, 5, 9)).toEqual([5, 7, 9]);
	});

	it('is only the pressed clip when there is no listed clip to start from', () => {
		expect(idsBetween(LISTED_IDS, null, 5)).toEqual([5]);
		expect(idsBetween(LISTED_IDS, 100, 5)).toEqual([5]);
	});
});
