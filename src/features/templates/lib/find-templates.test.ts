import { describe, expect, it } from 'vitest';
import { ALL_CATEGORIES, findTemplates, knownCategoriesOf } from './find-templates';
import type { Template } from './templates-api';

const template = (id: string, details: Partial<Template>): Template => ({
	id,
	title: id,
	description: '',
	category: 'science',
	field: '',
	slideCount: 10,
	coverUrl: 'https://example.com/cover.png',
	playerUrl: 'https://example.com/player',
	...details,
});

const star = template('star', { title: 'The life of a star', field: 'Space and physics' });
const pitch = template('pitch', {
	title: 'Noodle bar pitch',
	description: 'Ask for money to open a second place.',
	category: 'business',
});
const newer = template('newer', { category: 'crafts' });
const templates = [star, pitch, newer];

describe('findTemplates', () => {
	it('finds every word of the search in the title, field or description', () => {
		const find = (query: string) => findTemplates(templates, { query, category: ALL_CATEGORIES });
		expect(find('space STAR')).toEqual([star]);
		expect(find('noodle money')).toEqual([pitch]);
		expect(find('noodle star')).toEqual([]);
		expect(find('  ')).toEqual(templates);
	});

	it('looks only in the picked category', () => {
		expect(findTemplates(templates, { query: '', category: 'business' })).toEqual([pitch]);
		expect(findTemplates(templates, { query: 'star', category: 'business' })).toEqual([]);
	});
});

describe('knownCategoriesOf', () => {
	it('lists the categories that hold templates, without ones it has no name for', () => {
		expect(knownCategoriesOf(templates).map(({ id }) => id)).toEqual(['science', 'business']);
	});
});
