import { describe, expect, it } from 'vitest';
import { normalizeSearchQuery } from '@/features/clipboard/utils/normalize-search-query';

describe('normalizeSearchQuery', () => {
	it('trims and collapses whitespace', () => {
		expect(normalizeSearchQuery('  git \t push\n origin ')).toBe('git push origin');
	});

	it('turns a blank query into an empty string', () => {
		expect(normalizeSearchQuery(' \n\t ')).toBe('');
	});

	it('drops the invisible spaces Khmer keyboards type', () => {
		expect(normalizeSearchQuery('ភ្នំ\u200bពេញ')).toBe('ភ្នំពេញ');
		expect(normalizeSearchQuery('\u200b')).toBe('');
	});

	it('keeps case and punctuation', () => {
		expect(normalizeSearchQuery('Hello, World!')).toBe('Hello, World!');
	});
});
