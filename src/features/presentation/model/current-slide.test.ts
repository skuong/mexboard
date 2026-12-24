import { describe, expect, it } from 'vitest';
import { type CurrentSlideClues, findCurrentSlideId } from './current-slide';
import type { DeckSlide } from './deck';
import { DEFAULT_SLIDE_SETTINGS } from './slide-settings';

const slideAt = (frameId: string, x: number): DeckSlide => ({
	frameId,
	name: frameId,
	rect: { x, y: 0, width: 1000, height: 600 },
	settings: DEFAULT_SLIDE_SETTINGS,
	clicks: [],
	elementIds: [],
});
const slides = [slideAt('one', 0), slideAt('two', 2000), slideAt('three', 4000)];
const viewOver = (x: number) => ({ x, y: 0, width: 1000, height: 600 });
const clues = (changes: Partial<CurrentSlideClues>): CurrentSlideClues => ({
	slides,
	selectedSlideId: null,
	pickedSlideId: null,
	pickIsOnItsWay: false,
	view: viewOver(0),
	...changes,
});

describe('findCurrentSlideId', () => {
	it('follows the selection first', () => {
		expect(findCurrentSlideId(clues({ selectedSlideId: 'three', pickedSlideId: 'two' }))).toBe(
			'three',
		);
	});

	it('keeps a pick while the camera is still on its way to it', () => {
		expect(findCurrentSlideId(clues({ pickedSlideId: 'two', pickIsOnItsWay: true }))).toBe('two');
	});

	it('keeps an old pick that still mostly shows', () => {
		expect(findCurrentSlideId(clues({ pickedSlideId: 'two', view: viewOver(2300) }))).toBe('two');
	});

	it('follows the view once an old pick has scrolled away', () => {
		expect(findCurrentSlideId(clues({ pickedSlideId: 'two', view: viewOver(4000) }))).toBe('three');
	});
});
