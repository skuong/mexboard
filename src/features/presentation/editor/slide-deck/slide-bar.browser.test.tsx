import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { openNewDrawing, press, WIDE_WINDOW } from '@/test/browser/draw-window';
import { addSlide } from '../lib/add-slide';

const SCROLL_DOWN = { delta: { y: 40 } };

const viewport = () => usePresentationEditorStore.getState().viewport;
const transitionPicker = () => page.getByRole('button', { name: /^Arrives with/ });

/** Leaves the camera where it is, so only the test's own scrolling moves the canvas. */
async function openDrawingWithSlide() {
	await openNewDrawing(WIDE_WINDOW);
	const { api, slides } = usePresentationEditorStore.getState();
	if (!api) throw new Error('The canvas is not ready');
	addSlide(api, slides);
	await expect.element(transitionPicker()).toBeVisible();
}

describe('scrolling with the cursor over the slide bar', () => {
	it('pans the canvas', async () => {
		await openDrawingWithSlide();
		const { scrollY, zoom } = viewport();

		await userEvent.wheel(transitionPicker(), SCROLL_DOWN);

		await expect.poll(() => viewport().scrollY).toBeCloseTo(scrollY - SCROLL_DOWN.delta.y / zoom);
	});

	it('zooms the canvas while Ctrl is held', async () => {
		await openDrawingWithSlide();
		const { zoom } = viewport();

		await userEvent.keyboard('{Control>}');
		await userEvent.wheel(transitionPicker(), SCROLL_DOWN);
		await userEvent.keyboard('{/Control}');

		await expect.poll(() => viewport().zoom).toBeLessThan(zoom);
	});

	it('leaves the canvas still over the open transition menu', async () => {
		await openDrawingWithSlide();
		await press(transitionPicker());
		const menuItem = page.getByRole('menuitemradio', { name: 'Cut' });
		await expect.element(menuItem).toBeVisible();
		const viewportBefore = viewport();

		await userEvent.wheel(menuItem, SCROLL_DOWN);
		await new Promise((resolve) => setTimeout(resolve, 300));

		expect(viewport()).toEqual(viewportBefore);
	});
});
