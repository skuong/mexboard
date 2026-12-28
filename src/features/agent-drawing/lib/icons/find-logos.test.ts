import { describe, expect, it } from 'vitest';
import type { ThesvgIcon } from '@/bindings';
import { rankLogos } from './find-logos';

const logo = (slug: string, title: string, aliases: string[] = []): ThesvgIcon => ({
	slug,
	title,
	aliases,
	categories: [],
	license: null,
	guidelinesUrl: null,
	variants: ['default'],
});
const catalog = [
	logo('github-badge', 'GitHub'),
	logo('github', 'GitHub'),
	logo('github-actions', 'GitHub Actions'),
	logo('postgresql', 'PostgreSQL', ['postgres']),
	logo('go', 'Go'),
	logo('google', 'Google'),
];
const slugsFor = (query: string) => rankLogos(catalog, query).map(({ slug }) => slug);

describe('rankLogos', () => {
	it('puts the plain logo first', () => {
		expect(slugsFor('github logo')).toEqual(['github', 'github-badge', 'github-actions']);
	});

	it('finds a brand by another name, and needs every word', () => {
		expect(slugsFor('postgres')).toEqual(['postgresql']);
		expect(slugsFor('github pricing')).toEqual([]);
	});

	it('matches a short name only as a whole word', () => {
		expect(slugsFor('go')).toEqual(['go']);
	});
});
