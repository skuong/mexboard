import { describe, expect, it } from 'vitest';
import { buildDeck } from '../../model/deck';
import { animated, frame, step } from '../../model/testing/scene-fixtures';
import { exportPages } from './export-pages';
import { pageElements } from './page-elements';

const elements = [
	frame('one'),
	animated('a', 'one', step('a', { exit: 'dim' })),
	animated('b', 'one', step('b', { order: 1, exit: 'fadeOut' })),
	animated('c', 'one', step('c', { order: 2 })),
	frame('two', { x: 2000 }),
];
const slides = buildDeck(elements);

const positions = (pageMode: 'slide' | 'click') =>
	exportPages(slides, pageMode).map(({ position }) => [position.slideIndex, position.clickIndex]);

describe('exportPages', () => {
	it('gives each slide one page, at its last click', () => {
		expect(positions('slide')).toEqual([
			[0, 3],
			[1, 0],
		]);
	});

	it('gives every click its own page', () => {
		expect(positions('click')).toEqual([
			[0, 0],
			[0, 1],
			[0, 2],
			[0, 3],
			[1, 0],
		]);
	});
});

describe('pageElements', () => {
	const shownAt = (clickIndex: number) =>
		pageElements(elements, slides, {
			slide: slides[0],
			position: { slideIndex: 0, clickIndex },
		}).map((element) => `${element.id}:${element.opacity}`);

	it('shows the frame and only the steps seen at that click, dimming as set', () => {
		expect(shownAt(0)).toEqual(['one:100']);
		expect(shownAt(1)).toEqual(['one:100', 'a:100']);
		expect(shownAt(2)).toEqual(['one:100', 'a:25', 'b:100']);
		expect(shownAt(3)).toEqual(['one:100', 'a:25', 'c:100']);
	});
});
