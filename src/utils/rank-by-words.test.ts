import { describe, expect, it } from 'vitest';
import { rankByWords, toWords } from './rank-by-words';

const icons = [
	{ name: 'shield', tags: ['security', 'cybersecurity'] },
	{ name: 'lock', tags: ['security', 'password'] },
	{ name: 'circle-gauge', tags: ['speed', 'fast performance'] },
	{ name: 'users', tags: ['people'] },
];
const find = (query: string) => rankByWords(icons, query, (icon) => icon).map(({ name }) => name);

describe('rankByWords', () => {
	it('puts an exact name first, then words in the name, then tags', () => {
		expect(find('lock')).toEqual(['lock']);
		expect(find('gauge security')).toEqual(['circle-gauge', 'lock', 'shield']);
	});

	it('finds an icon when only some of the words match', () => {
		expect(find('speed up our sync')).toEqual(['circle-gauge']);
	});

	it('matches plurals and the start of a longer word', () => {
		expect(find('user')).toEqual(['users']);
		expect(find('perf')).toEqual(['circle-gauge']);
	});

	it('finds nothing for an empty query or unrelated words', () => {
		expect(find('')).toEqual([]);
		expect(find('banana')).toEqual([]);
	});
});

describe('toWords', () => {
	it('keeps words in other scripts and those that end in ss', () => {
		expect(toWords('Express រូបភាព')).toEqual(['express', 'រូបភាព']);
	});
});
