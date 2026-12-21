import { describe, expect, it } from 'vitest';
import { buildDeck } from '@/features/presentation/model/deck';
import { frame } from '@/features/presentation/model/testing/scene-fixtures';
import { findSlide } from './find-slide';
import { OUTLINE_PART_KEY } from './outline/outline-part';

const elements = [
	frame('intro', { name: 'Welcome', x: 0 }),
	frame('goals', {
		name: 'Goals',
		x: 2000,
		customData: { [OUTLINE_PART_KEY]: { slideKey: 'goals-key', role: 'slide' } },
	}),
	frame('more', { name: 'Goals', x: 4000 }),
];
const deck = buildDeck(elements);

describe('findSlide', () => {
	it('finds a slide by its number in deck order', () => {
		expect(findSlide(deck, elements, '1').frameId).toBe('intro');
	});

	it('finds a slide by its outline key before its name', () => {
		expect(findSlide(deck, elements, 'goals-key').frameId).toBe('goals');
	});

	it('finds a slide by its name, ignoring case', () => {
		expect(findSlide(deck, elements, 'welcome').frameId).toBe('intro');
	});

	it('refuses a name two slides share', () => {
		expect(() => findSlide(deck, elements, 'Goals')).toThrow('2 slides are named "Goals"');
	});

	it('says how many slides there are when none matches', () => {
		expect(() => findSlide(deck, elements, '7')).toThrow('The drawing has 3 slides.');
	});
});
