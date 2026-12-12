import { describe, expect, it } from 'vitest';
import { splitBySearchMatches } from '@/features/clipboard/utils/split-by-search-matches';

describe('splitBySearchMatches', () => {
	it('marks every place a word appears, ignoring English case', () => {
		expect(splitBySearchMatches('Git push, git pull', 'GIT')).toEqual([
			{ text: 'Git', isMatch: true },
			{ text: ' push, ', isMatch: false },
			{ text: 'git', isMatch: true },
			{ text: ' pull', isMatch: false },
		]);
	});

	it('merges overlapping matches of different words', () => {
		expect(splitBySearchMatches('database', 'data base')).toEqual([
			{ text: 'database', isMatch: true },
		]);
	});

	it('returns the whole text unmarked when nothing matches or the query is blank', () => {
		expect(splitBySearchMatches('hello', 'xyz')).toEqual([{ text: 'hello', isMatch: false }]);
		expect(splitBySearchMatches('hello', '  ')).toEqual([{ text: 'hello', isMatch: false }]);
	});

	it('matches letters outside English exactly, like the Rust search', () => {
		expect(splitBySearchMatches('École', 'école')).toEqual([{ text: 'École', isMatch: false }]);
		expect(splitBySearchMatches('សួស្តី ពិភពលោក', 'ពិភព')).toEqual([
			{ text: 'សួស្តី ', isMatch: false },
			{ text: 'ពិភព', isMatch: true },
			{ text: 'លោក', isMatch: false },
		]);
	});
});
