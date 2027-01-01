import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { openDrawingWithSlide } from '@/test/browser/open-drawing-with-slide';

const SCROLL_DOWN = { delta: { y: 40 } };

const viewport = () => usePresentationEditorStore.getState().viewport;

function frameTitle() {
	const title = document.querySelector('.excalidraw [id*="-frame-name-"]');
	if (!title) throw new Error('The slide has no title on the canvas');
	return page.elementLocator(title);
}

async function openDrawingWithSlideTitleInView() {
	await openDrawingWithSlide();
	const { api } = usePresentationEditorStore.getState();
	api?.scrollToContent(api.getSceneElements(), {
		fitToViewport: true,
		viewportZoomFactor: 0.6,
		animate: false,
	});
	await expect.element(frameTitle()).toBeInViewport();
}

describe("scrolling with the cursor over a slide's title on the canvas", () => {
	it('pans the canvas', async () => {
		await openDrawingWithSlideTitleInView();
		const { scrollY, zoom } = viewport();

		await userEvent.wheel(frameTitle(), SCROLL_DOWN);

		await expect.poll(() => viewport().scrollY).toBeCloseTo(scrollY - SCROLL_DOWN.delta.y / zoom);
	});

	it('zooms the canvas while Ctrl is held', async () => {
		await openDrawingWithSlideTitleInView();
		const { zoom } = viewport();

		await userEvent.keyboard('{Control>}');
		await userEvent.wheel(frameTitle(), SCROLL_DOWN);
		await userEvent.keyboard('{/Control}');

		await expect.poll(() => viewport().zoom).toBeLessThan(zoom);
	});
});
