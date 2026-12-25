import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import {
	drawStrokes,
	NARROW_WINDOW,
	openNewDrawing,
	press,
	pressableCanvas,
	slidesPanel,
	slidesPanelToggle,
	WIDE_WINDOW,
} from '@/test/browser/draw-window';

describe.each([
	['a narrow window', NARROW_WINDOW],
	['a wide window', WIDE_WINDOW],
])('the slides and animations panel in %s', (_, windowSize) => {
	it('opens from its toggle', async () => {
		await openNewDrawing(windowSize);

		await press(slidesPanelToggle());

		await expect.element(slidesPanel()).toBeVisible();
	});

	it('stays open while you draw, press the canvas or press Esc', async () => {
		await openNewDrawing(windowSize);
		await press(slidesPanelToggle());
		drawStrokes();

		await press(pressableCanvas());
		await userEvent.keyboard('{Escape}');

		await expect.element(slidesPanel()).toBeVisible();
	});

	it('closes from its close button', async () => {
		const screen = await openNewDrawing(windowSize);
		await press(slidesPanelToggle());

		await press(screen.getByRole('button', { name: 'Close' }).first());

		await expect.element(slidesPanel()).not.toBeInTheDocument();
	});
});

// In a narrow window the open panel covers its own toggle, so only the wide one can test it.
describe('the slides and animations panel in a wide window', () => {
	it('closes from its toggle', async () => {
		await openNewDrawing(WIDE_WINDOW);
		await press(slidesPanelToggle());
		await expect.element(slidesPanel()).toBeVisible();

		await press(slidesPanelToggle());

		await expect.element(slidesPanel()).not.toBeInTheDocument();
	});
});
