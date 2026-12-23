import { describe, expect, it } from 'vitest';
import { indentedJson, textFacts } from '@/features/clip-preview/utils/text-facts';

describe('textFacts', () => {
	it('counts characters, words and lines', () => {
		expect(textFacts('Hi Dara,\nThanks again')).toEqual({ characters: 21, words: 4, lines: 2 });
	});

	it('counts a Khmer cluster as one character', () => {
		expect(textFacts('ខ្មែរ').characters).toBe(2);
	});

	it('has nothing to count in empty text', () => {
		expect(textFacts('')).toEqual({ characters: 0, words: 0, lines: 0 });
	});
});

describe('indentedJson', () => {
	it('indents an object', () => {
		expect(indentedJson('{"a":1}')).toBe('{\n  "a": 1\n}');
	});

	it('leaves plain text and broken JSON alone', () => {
		expect(indentedJson('hello')).toBeNull();
		expect(indentedJson('{"a":')).toBeNull();
	});
});
