import { expect, it } from 'vitest';
import { shareInHundred } from './share-in-hundred';

it('shares exactly a hundred squares, whatever the numbers add up to', () => {
	expect(shareInHundred([42, 24, 15, 11, 8])).toEqual([42, 24, 15, 11, 8]);
	expect(shareInHundred([1, 1, 1])).toEqual([34, 33, 33]);
	expect(shareInHundred([300, 100])).toEqual([75, 25]);
});
