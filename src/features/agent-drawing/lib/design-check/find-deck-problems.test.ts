import { describe, expect, it } from 'vitest';
import type { OutlineSlide_Serialize } from '@/bindings';
import { findDesignProblems } from './find-design-problems';
import { drawSlide, goodSlide } from './testing/drawn-slide-fixtures';

const drawDeck = (slides: OutlineSlide_Serialize[]) =>
	slides.flatMap((slide, index) => drawSlide(slide, [], index));

const rulesBrokenByDeck = (slides: OutlineSlide_Serialize[]) =>
	findDesignProblems(drawDeck(slides), slides).map(({ rule, slideKey }) => [rule, slideKey]);

describe('checking the whole deck', () => {
	const titleSlide: OutlineSlide_Serialize = {
		key: 'intro',
		title: 'Q1 roadmap',
		layout: 'title',
		notes: 'Welcome.',
	};
	const slideNamed = (key: string): OutlineSlide_Serialize => ({
		...goodSlide,
		key,
		title: `This slide says ${key}`,
	});

	it('wants a title slide first', () => {
		const slides = [slideNamed('a'), titleSlide, slideNamed('b')];
		expect(rulesBrokenByDeck(slides)).toEqual([['missingTitleSlide', undefined]]);
	});

	it('reports the later of two slides with the same title', () => {
		const sameTitle = { ...goodSlide, key: 'again' };
		expect(rulesBrokenByDeck([titleSlide, goodSlide, sameTitle])).toEqual([
			['repeatedTitle', 'again'],
		]);
	});

	it('reports the third list in a row', () => {
		const slides = [titleSlide, slideNamed('a'), slideNamed('b'), slideNamed('c')];
		expect(rulesBrokenByDeck(slides)).toEqual([['repeatedLayout', 'c']]);
	});

	it('reports a deck where more than half of the slides move', () => {
		const moving = { build: 'eachBullet' } as const;
		const slides: OutlineSlide_Serialize[] = [
			titleSlide,
			{ ...slideNamed('a'), ...moving },
			{ ...slideNamed('b'), bullets: [], diagram: 'flowchart LR', transition: 'morph' },
			{ ...slideNamed('c'), ...moving },
		];
		expect(rulesBrokenByDeck(slides)).toEqual([['tooMuchMotion', undefined]]);
	});

	it('leaves the deck alone when the outline has only some of its slides', () => {
		const slides = [slideNamed('a'), slideNamed('b'), slideNamed('c')];
		expect(findDesignProblems(drawDeck(slides), slides.slice(0, 2))).toEqual([]);
	});
});
