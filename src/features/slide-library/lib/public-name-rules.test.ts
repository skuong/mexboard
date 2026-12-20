import { describe, expect, it } from 'vitest';
import { handleProblem, normalizeTag } from './public-name-rules';

describe('handleProblem', () => {
	it('accepts plain handles and refuses reserved or badly formed ones', () => {
		expect(handleProblem('sokhuong')).toBeNull();
		expect(handleProblem('ab')).not.toBeNull();
		expect(handleProblem('two--hyphens')).not.toBeNull();
		expect(handleProblem('admin')).toBe('That name is kept for Mexboard itself.');
	});
});

describe('normalizeTag', () => {
	it('lower-cases tags in any script and refuses spaces', () => {
		expect(normalizeTag(' #Science ')).toBe('science');
		expect(normalizeTag('ភាសាខ្មែរ')).toBe('ភាសាខ្មែរ');
		expect(normalizeTag('two words')).toBeNull();
	});
});
