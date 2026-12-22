import { describe, expect, it } from 'vitest';
import { buildDeck } from './deck';
import { slideInView } from './slide-in-view';
import { frame } from './testing/scene-fixtures';

const slides = buildDeck([frame('one'), frame('two', { x: 2000 }), frame('three', { x: 4000 })]);
const view = (x: number, width = 1200) => ({ x, y: -100, width, height: 900 });

describe('slideInView', () => {
	it('picks the slide whose frame holds the middle of the view', () => {
		expect(slideInView(slides, view(1800))?.frameId).toBe('two');
	});

	it('picks the visible slide nearest the middle when no frame holds it', () => {
		expect(slideInView(slides, view(1580, 520))?.frameId).toBe('two');
	});

	it('gives null when no slide shows', () => {
		expect(slideInView(slides, view(-5000))).toBeNull();
	});
});
