import { beforeEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { presentWithKeys } from '@/features/drawing-shortcuts/testing/present-with-keys';
import { presentationActions } from '../../present/lib/presentation-actions';
import { handlePhoneMessage } from '../../remote/lib/handle-phone-message';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';

const sessionId = 'session';
const touchPad = (point: { x: number; y: number } | null) =>
	handlePhoneMessage({ kind: 'presentation-laser', sessionId, point }, sessionId);

const dot = () => page.getByTestId('laser-dot');
const slideBox = () => dot().element().parentElement?.getBoundingClientRect() ?? new DOMRect();

/** Where the middle of the dot is on the slide, from 0 to 1 across and down. */
function dotPlace() {
	const box = dot().element().getBoundingClientRect();
	const slide = slideBox();
	return {
		x: (box.x + box.width / 2 - slide.x) / slide.width,
		y: (box.y + box.height / 2 - slide.y) / slide.height,
	};
}

const glides = () =>
	dot()
		.element()
		.getAnimations()
		.map((animation) => (animation as CSSTransition).transitionProperty);

describe('the laser dot of the phone remote', () => {
	beforeEach(async () => {
		await presentWithKeys('audience', 'standard');
		touchPad({ x: 0.25, y: 0.5 });
		await expect.element(dot()).toHaveStyle({ opacity: '1' });
	});

	it('shows where the finger is, at the same size on any slide', () => {
		expect(dotPlace().x).toBeCloseTo(0.25, 2);
		expect(dotPlace().y).toBeCloseTo(0.5, 2);
		expect(dot().element().getBoundingClientRect().width).toBeCloseTo(18, 1);
	});

	it('glides to the next point while the finger moves', async () => {
		touchPad({ x: 0.75, y: 0.25 });
		await expect.poll(glides).toEqual(['transform']);
		await expect.poll(() => dotPlace().x).toBeCloseTo(0.75, 2);
		expect(dotPlace().y).toBeCloseTo(0.25, 2);
	});

	it('appears where the finger lands again, without gliding from where it lifted', async () => {
		touchPad(null);
		await expect.element(dot()).toHaveStyle({ opacity: '0' });
		touchPad({ x: 0.75, y: 0.25 });
		await expect.element(dot()).toHaveStyle({ opacity: '1' });
		expect(glides()).toEqual([]);
		expect(dotPlace().x).toBeCloseTo(0.75, 2);
	});

	it('follows the camera to a zoomed part of the slide', async () => {
		const slide = usePresentationSessionStore.getState().show?.slides[0]?.rect;
		if (!slide) throw new Error('fixture has a slide');
		presentationActions.setZoom({ ...slide, width: slide.width / 2, height: slide.height / 2 });
		await expect.poll(() => dotPlace().x).toBeCloseTo(0.5, 2);
		await expect.poll(() => dotPlace().y).toBeCloseTo(1, 2);
	});
});
