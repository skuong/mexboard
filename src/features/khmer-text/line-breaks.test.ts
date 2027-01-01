import { describe, expect, it } from 'vitest';
import { hasKhmer, splitKhmerLetters, splitKhmerWords } from './line-breaks';

describe('splitKhmerWords', () => {
	it('finds the words in Khmer, which has no spaces between them', () => {
		expect(splitKhmerWords('ខ្ញុំចង់បង្ហាញផែនការ')).toEqual(['ខ្ញុំ', 'ចង់', 'បង្ហាញ', 'ផែនការ']);
	});

	it('breaks where the person typed a zero-width space', () => {
		expect(splitKhmerWords('ភ្នំ\u200Bពេញ')).toEqual(['ភ្នំ\u200B', 'ពេញ']);
	});

	it('never starts a line with a full stop or a repeat sign', () => {
		expect(splitKhmerWords('ផែនការ។').at(-1)).toBe('ផែនការ។');
		expect(splitKhmerWords('ផ្សេងៗ').at(-1)).toMatch(/.ៗ$/u);
	});

	it('keeps brackets and quotes with the word they hold', () => {
		expect(splitKhmerWords('(ផែនការ)')).toEqual(['(ផែនការ)']);
		expect(splitKhmerWords('"ផែនការ"')).toEqual(['"ផែនការ"']);
		expect(splitKhmerWords('ខ្ញុំ«ផែនការ»')).toEqual(['ខ្ញុំ', '«ផែនការ»']);
	});

	it('leaves other writing alone', () => {
		expect(splitKhmerWords('roadmap')).toEqual(['roadmap']);
		expect(splitKhmerWords('计划')).toEqual(['计划']);
	});

	it.each([
		'ខ្ញុំចង់បង្ហាញផែនការថ្មីរបស់ក្រុម។',
		'Mexboardជាកម្មវិធី(ថ្មី)',
		'២០២៦\u200Bឆ្នាំ',
	])('loses nothing from %s', (text) => {
		expect(splitKhmerWords(text).join('')).toBe(text);
		expect(splitKhmerLetters(text).join('')).toBe(text);
	});
});

describe('splitKhmerLetters', () => {
	it('keeps vowels, signs and stacked consonants on their letter', () => {
		expect(splitKhmerLetters('ស្ត្រី')).toEqual(['ស្ត្រី']);
		expect(splitKhmerLetters('ខ្ញុំចង់')).toEqual(['ខ្ញុំ', 'ច', 'ង់']);
	});

	it('splits other words the way Excalidraw does', () => {
		expect(splitKhmerLetters('ab😀')).toEqual(['a', 'b', '😀']);
	});
});

it('tells Khmer from other writing', () => {
	expect(hasKhmer('Plan ផែនការ')).toBe(true);
	expect(hasKhmer('Plan')).toBe(false);
});
