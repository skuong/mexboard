import { describe, expect, it } from 'vitest';
import { searchIcons } from '@/features/icons/utils/search-icons';

type TestIcon = { name: string; aliases: string[] };

const icons: TestIcon[] = [
	{ name: 'arrow-up-right', aliases: [] },
	{ name: 'house', aliases: ['home'] },
	{ name: 'arrow-up', aliases: [] },
	{ name: 'house-plus', aliases: ['home-plus'] },
];

const search = (query: string) =>
	searchIcons(
		icons,
		query,
		(icon) => icon.name,
		(icon) => icon.aliases,
	).map((icon) => icon.name);

describe('searchIcons', () => {
	it('keeps every icon for an empty query', () => {
		expect(search('  ')).toEqual(icons.map((icon) => icon.name));
	});

	it('matches aliases', () => {
		expect(search('home')).toEqual(['house', 'house-plus']);
	});

	it('needs every word to match and ignores dashes', () => {
		expect(search('up arrow')).toEqual(['arrow-up-right', 'arrow-up']);
		expect(search('arrow-up')).toEqual(['arrow-up', 'arrow-up-right']);
	});

	it('puts exact and prefix name matches first', () => {
		expect(search('house')).toEqual(['house', 'house-plus']);
		expect(search('PLUS')).toEqual(['house-plus']);
	});
});
