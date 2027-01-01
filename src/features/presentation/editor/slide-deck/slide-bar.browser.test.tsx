import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { press } from '@/test/browser/draw-window';
import { openDrawingWithSlide } from '@/test/browser/open-drawing-with-slide';

const SCROLL_DOWN = { delta: { y: 40 } };

const viewport = () => usePresentationEditorStore.getState().viewport;
const transitionPicker = () => page.getByRole('button', { name: /^Arrives with/ });

async function openDrawingWithSlideBar() {
	await openDrawingWithSlide();
	await expect.element(transitionPicker()).toBeVisible();
}

describe('scrolling with the cursor over the slide bar', () => {
	it('pans the canvas', async () => {
		await openDrawingWithSlideBar();
		const { scrollY, zoom } = viewport();

		await userEvent.wheel(transitionPicker(), SCROLL_DOWN);

		await expect.poll(() => viewport().scrollY).toBeCloseTo(scrollY - SCROLL_DOWN.delta.y / zoom);
	});

	it('zooms the canvas while Ctrl is held', async () => {
		await openDrawingWithSlideBar();
		const { zoom } = viewport();

		await userEvent.keyboard('{Control>}');
		await userEvent.wheel(transitionPicker(), SCROLL_DOWN);
		await userEvent.keyboard('{/Control}');

		await expect.poll(() => viewport().zoom).toBeLessThan(zoom);
	});

	it('leaves the canvas still over the open transition menu', async () => {
		await openDrawingWithSlideBar();
		await press(transitionPicker());
		const menuItem = page.getByRole('menuitemradio', { name: 'Cut' });
		await expect.element(menuItem).toBeVisible();
		const viewportBefore = viewport();

		await userEvent.wheel(menuItem, SCROLL_DOWN);
		await new Promise((resolve) => setTimeout(resolve, 300));

		expect(viewport()).toEqual(viewportBefore);
	});
});
