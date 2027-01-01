import { beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import '@/main.css';
import { buildDeck } from '../../model/deck';
import { START_POSITION } from '../../model/deck-position';
import { animated, frame, step } from '../../model/testing/scene-fixtures';
import type { PreparedShow } from '../lib/prepare-show';
import { Stage } from './stage';

const TRANSITION_MS = 300;
const slides = buildDeck([
	frame('one', {}, { order: 0 }),
	animated('title', 'one', step('title', { effect: 'wipe', durationMs: 200 })),
	frame('two', { x: 2000 }, { order: 1, transition: 'fly', transitionMs: TRANSITION_MS }),
	frame('three', { x: 4000 }, { order: 2, transition: 'fade', transitionMs: TRANSITION_MS }),
]);

const layer = (frameId: string, x: number, stepId: string | null = null) => ({
	key: `${frameId}-${stepId}`,
	frameId,
	stepId,
	morphId: null,
	elementIds: [],
	rect: { x, y: 100, width: 400, height: 200 },
	markup:
		'<svg viewBox="0 0 400 200" width="100%" height="100%"><rect width="400" height="200"/></svg>',
});

const show: PreparedShow = {
	slides,
	layers: [layer('one', 100), layer('one', 600, 'title'), layer('two', 2100), layer('three', 4100)],
	morphs: {},
	theme: 'light',
	background: '#ffffff',
	startPosition: START_POSITION,
};

const layerOf = (frameId: string) =>
	document.querySelector<HTMLElement>(`[data-frame-id="${frameId}"]:not([data-step-id])`);
const visibleSlides = () =>
	['one', 'two', 'three'].filter((id) =>
		layerOf(id)?.checkVisibility({ visibilityProperty: true }),
	);
const title = () => document.querySelector<HTMLElement>('[data-step-id="title"]');

describe('animations on the stage', () => {
	let goTo: (slideIndex: number, clickIndex?: number) => Promise<void>;

	beforeEach(async () => {
		const stageAt = (slideIndex: number, clickIndex: number) => (
			<div style={{ width: 800, height: 450 }}>
				<Stage show={show} position={{ slideIndex, clickIndex }} className="size-full" />
			</div>
		);
		const { rerender } = await render(stageAt(0, 0));
		goTo = async (slideIndex, clickIndex = 0) => rerender(stageAt(slideIndex, clickIndex));
	});

	it('draws only the slide that is on screen', async () => {
		expect(visibleSlides()).toEqual(['one']);
		await goTo(2);
		await expect.poll(visibleSlides).toEqual(['three']);
	});

	it('draws both slides while the camera flies from one to the other', async () => {
		await goTo(1);
		expect(visibleSlides()).toEqual(['one', 'two']);
		await expect.poll(visibleSlides).toEqual(['two']);
	});

	it('draws a slide at its size on screen, so an item that animates stays sharp', () => {
		expect(layerOf('one')?.parentElement?.style.zoom).toBe('0.5');
		expect(layerOf('one')?.parentElement?.style.transform).toContain('scale(1)');
		expect(layerOf('one')?.getBoundingClientRect().width).toBeCloseTo(200);
	});

	it('wipes an item in, then leaves its drawing as it was', async () => {
		const drawing = title()?.innerHTML;
		await goTo(0, 1);
		expect(title()?.getAnimations({ subtree: true })).toHaveLength(2);
		await expect.poll(() => title()?.innerHTML).toBe(drawing);
		expect(title()?.style.opacity).toBe('1');
	});

	it('leaves a wiped item as it was when the presenter steps back before it is over', async () => {
		const drawing = title()?.innerHTML;
		await goTo(0, 1);
		await goTo(0, 0);
		await expect.poll(() => title()?.innerHTML).toBe(drawing);
		expect(title()?.style.opacity).toBe('0');
	});

	it('ends on the newest slide when a fade is overtaken by another', async () => {
		await goTo(2);
		await goTo(1);
		await goTo(2);
		await expect.poll(visibleSlides).toEqual(['three']);
		await expect.poll(() => layerOf('three')?.getBoundingClientRect().x).toBeCloseTo(50, 0);
	});
});
