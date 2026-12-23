import { describe, expect, it } from 'vitest';
import { buildDeck } from '../../model/deck';
import { animated, frame, step } from '../../model/testing/scene-fixtures';
import { pointOnSlide } from './handle-phone-message';
import { buildRemoteState } from './remote-state';

const elements = [
	frame('one', { name: 'Intro' }, { notes: 'Say hello' }),
	animated('a', 'one', step('a')),
	frame('two', { x: 2000, name: 'Sync' }),
];
const slides = buildDeck(elements);

const stateAt = (slideIndex: number, clickIndex: number) =>
	buildRemoteState({
		sessionId: 'session',
		title: 'Deck',
		slides,
		elements,
		shared: {
			position: { slideIndex, clickIndex },
			blackout: false,
			laserOn: false,
			timer: { startedAt: 1_000, pausedAt: null },
			ink: [],
			zoom: null,
			ended: false,
		},
		slideImage: null,
		now: 61_000,
	});

describe('buildRemoteState', () => {
	it('says where the deck is, with the notes and the time', () => {
		expect(stateAt(0, 0)).toMatchObject({
			slideIndex: 0,
			slideCount: 2,
			clickIndex: 0,
			clickCount: 1,
			notes: 'Say hello',
			timer: { elapsedMs: 60_000, paused: false },
		});
	});

	it('names what the next click or slide brings', () => {
		expect(stateAt(0, 1).nextLabel).toBe('Sync');
		expect(stateAt(1, 0).nextLabel).toBeNull();
		expect(stateAt(0, 0).nextLabel).toBe('Rectangle');
	});
});

describe('pointOnSlide', () => {
	it('turns a point on the touchpad into one on the slide', () => {
		const [, second] = slides;
		if (!second) throw new Error('fixture has two slides');
		expect(pointOnSlide(second, { x: 0.5, y: 1 })).toEqual({ x: 2800, y: 900 });
	});
});
