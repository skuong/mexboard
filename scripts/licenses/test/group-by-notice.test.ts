import { describe, expect, it } from 'vitest';
import { groupByNotice } from '../group-by-notice.ts';

describe('groupByNotice', () => {
	it('puts software with the same notice in one group, named after the first', () => {
		const text = 'MIT License\n\nCopyright (c) Expo';
		const notices = groupByNotice([
			{ name: 'expo', license: 'MIT', text },
			{ name: 'expo-font', license: 'MIT', text: text.replace('\n\n', '\n') },
		]);
		expect(notices).toEqual([{ names: ['expo', 'expo-font'], license: 'MIT', text }]);
	});

	it('sorts the groups by name and ignores the @ of a scope', () => {
		const notices = groupByNotice(
			['zod', '@noble/hashes', 'jose'].map((name) => ({ name, license: 'MIT', text: name })),
		);
		expect(notices.map(({ names }) => names[0])).toEqual(['jose', '@noble/hashes', 'zod']);
	});
});
