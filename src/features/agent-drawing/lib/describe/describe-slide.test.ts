import { describe, expect, it } from 'vitest';
import { buildDeck } from '@/features/presentation/model/deck';
import {
	animated,
	element,
	frame,
	step,
} from '@/features/presentation/model/testing/scene-fixtures';
import { OUTLINE_PART_KEY, type OutlinePart } from '../outline/outline-part';
import { describeSlide } from './describe-slide';

const part = (fields: Omit<OutlinePart, 'slideKey'>) => ({
	[OUTLINE_PART_KEY]: { slideKey: 'plan', ...fields },
});
const text = (id: string, words: string, customData?: Record<string, unknown>) =>
	element(id, { type: 'text', frameId: 'slide', text: words, originalText: words, customData });
const iconStroke = (id: string) =>
	element(id, {
		type: 'line',
		frameId: 'slide',
		groupIds: ['rocket'],
		customData: part({ role: 'icon', icon: 'lucide:rocket' }),
	});

const scene = [
	text('title', 'Our\n plan', part({ role: 'title' })),
	text('bullet', '• Ship it', part({ role: 'bullet' })),
	text('note', 'Ask Dara'),
	iconStroke('flame'),
	iconStroke('body'),
	animated('box', 'slide', step('box')),
	frame('slide', { customData: part({ role: 'slide', layout: 'bullets' }) }),
];

describe('describeSlide', () => {
	const byId = new Map(scene.map((shape) => [shape.id, shape]));
	const slide = describeSlide(buildDeck(scene)[0], 1, byId, false);

	it('gives texts back as the outline wrote them, without the lines and dots Mexboard added', () => {
		expect(slide.title).toBe('Our plan');
		expect(slide.bullets).toEqual(['Ship it']);
	});

	it('gives a title in capitals back as it was written, unless a person changed it', () => {
		const titleReadFrom = (words: string) => {
			const title = text('title', words, part({ role: 'title', wordsBeforeCapitals: 'Our plan' }));
			const poster = [title, ...scene.slice(1)];
			const posterById = new Map(poster.map((shape) => [shape.id, shape]));
			return describeSlide(buildDeck(poster)[0], 1, posterById, false).title;
		};
		expect(titleReadFrom('OUR PLAN')).toBe('Our plan');
		expect(titleReadFrom('OUR NEW PLAN')).toBe('OUR NEW PLAN');
	});

	it('names an icon once, though several shapes draw it', () => {
		expect(slide.icons).toEqual(['lucide:rocket']);
	});

	it('keeps what a person wrote apart from the outline', () => {
		expect(slide.otherText).toEqual(['Ask Dara']);
	});

	it('counts only the clicks that come after the slide appeared', () => {
		expect(slide.clicks).toBe(1);
	});
});
