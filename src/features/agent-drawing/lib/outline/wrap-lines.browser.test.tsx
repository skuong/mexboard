import { describe, expect, it } from 'vitest';
import { wrapLines } from './wrap-lines';

describe('wrapLines', () => {
	it('breaks at spaces and keeps the line breaks already there', () => {
		expect(wrapLines('one two\nthree', 20, 1000)).toEqual(['one two', 'three']);
		expect(wrapLines('one two', 20, 1)).toEqual(['one', 'two']);
	});

	it('keeps a word whole on its own line when it is wider than the line', () => {
		expect(wrapLines('a Donaudampfschifffahrt b', 20, 60)).toEqual([
			'a',
			'Donaudampfschifffahrt',
			'b',
		]);
	});
});
