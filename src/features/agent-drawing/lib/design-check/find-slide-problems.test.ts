import { describe, expect, it } from 'vitest';
import type { DesignRule, OutlineSlide_Serialize } from '@/bindings';
import { findDesignProblems } from './find-design-problems';
import { type DrawnPart, drawSlide, goodSlide } from './testing/drawn-slide-fixtures';

const rulesBrokenBy = (slide: OutlineSlide_Serialize, parts?: DrawnPart[]): DesignRule[] =>
	findDesignProblems(drawSlide(slide, parts), [slide]).map(({ rule }) => rule);

describe('checking one slide', () => {
	it('finds nothing wrong with a short slide that has notes', () => {
		expect(rulesBrokenBy(goodSlide)).toEqual([]);
	});

	it('asks for a title that says the point', () => {
		expect(rulesBrokenBy({ ...goodSlide, title: '' })).toEqual(['missingTitle']);
		expect(rulesBrokenBy({ ...goodSlide, title: 'Our goals' })).toEqual(['topicTitle']);
		expect(rulesBrokenBy({ ...goodSlide, title: 'Why now?' })).toEqual([]);
	});

	it('lets title and section slides name a topic', () => {
		expect(
			rulesBrokenBy({ key: 'a', layout: 'section', title: 'Results', notes: 'Next.' }),
		).toEqual([]);
	});

	it('counts the words of Khmer, which has no spaces between them', () => {
		const khmerBullet = 'យើងនឹងធ្វើឱ្យកម្មវិធីនេះដំណើរការលឿនជាងមុនសម្រាប់អ្នកប្រើប្រាស់ទាំងអស់នៅក្នុងប្រទេសកម្ពុជា';
		expect(rulesBrokenBy({ ...goodSlide, bullets: [khmerBullet] })).toEqual(['longBullet']);
	});

	it('reports a title that wraps onto a third line', () => {
		const threeLines = { role: 'title', text: 'one\ntwo\nthree' } as const;
		expect(rulesBrokenBy(goodSlide, [threeLines])).toEqual(['longTitle']);
	});

	it('reports too many bullets, words and clicks, and names the long bullets', () => {
		const longBullet = 'word '.repeat(13).trim();
		const slide: OutlineSlide_Serialize = {
			...goodSlide,
			bullets: ['Short', longBullet, 'Short', longBullet, longBullet, longBullet],
			build: 'eachBullet',
		};
		const problems = findDesignProblems(drawSlide(slide), [slide]);
		expect(problems.map(({ rule }) => rule)).toEqual([
			'tooManyBullets',
			'longBullet',
			'crowdedSlide',
			'tooManyClicks',
		]);
		expect(problems[1]?.advice).toContain('2, 4, 5, 6');
	});

	it('wants an icon on every card or on none, and at most four cards', () => {
		const card = { title: 'Speed' };
		const cardWithIcon = { title: 'Speed', icon: 'lucide:gauge' };
		const withCards = (cards: OutlineSlide_Serialize['cards']) =>
			rulesBrokenBy({ key: 'plan', title: 'We fix speed first', cards, notes: 'Speed.' });
		expect(withCards([cardWithIcon, cardWithIcon])).toEqual([]);
		expect(withCards([card, cardWithIcon])).toEqual(['mixedIcons']);
		expect(withCards([card, card, card, card, card])).toEqual(['tooManyCards']);
	});

	it('looks at the text as it was drawn, for its size and the edges of the slide', () => {
		const shrunkBullet = { role: 'bullet', fontSize: 24, y: 420 } as const;
		const smallLabel = { role: 'diagram', fontSize: 14 } as const;
		const bulletBelowTheSlide = { role: 'bullet', y: 850 } as const;
		const readableLabel = { role: 'diagram', fontSize: 20 } as const;
		expect(rulesBrokenBy(goodSlide, [shrunkBullet])).toEqual(['smallText']);
		expect(rulesBrokenBy(goodSlide, [smallLabel])).toEqual(['smallText']);
		expect(rulesBrokenBy(goodSlide, [bulletBelowTheSlide])).toEqual(['textPastEdge']);
		expect(rulesBrokenBy(goodSlide, [readableLabel])).toEqual([]);
	});

	it('suggests cards when a few bullets leave the lower half empty', () => {
		const highBullet = { role: 'bullet', y: 200 } as const;
		const lowBullet = { role: 'bullet', y: 420 } as const;
		expect(rulesBrokenBy(goodSlide, [highBullet])).toEqual(['mostlyEmpty']);
		expect(rulesBrokenBy(goodSlide, [highBullet, lowBullet])).toEqual([]);
	});

	it('reports a diagram with more than twelve shapes', () => {
		const shape = { role: 'diagram', type: 'rectangle' } as const;
		expect(rulesBrokenBy(goodSlide, Array(12).fill(shape))).toEqual([]);
		expect(rulesBrokenBy(goodSlide, Array(13).fill(shape))).toEqual(['largeDiagram']);
	});

	it('asks for notes, and for the source of a figure', () => {
		const withFigure = { ...goodSlide, bullets: ['Paste is 40% faster'] };
		expect(rulesBrokenBy({ ...goodSlide, notes: ' ' })).toEqual(['missingNotes']);
		expect(rulesBrokenBy({ ...withFigure, notes: 'We made it faster.' })).toEqual([
			'unsourcedFigure',
		]);
		expect(rulesBrokenBy({ ...withFigure, notes: 'Our own test, March 2026.' })).toEqual([]);
		expect(rulesBrokenBy({ ...withFigure, notes: 'This is a goal.' })).toEqual([]);
	});

	it('leaves hidden slides alone', () => {
		expect(rulesBrokenBy({ key: 'extra', bullets: ['Spare'], hidden: true })).toEqual([]);
	});
});
