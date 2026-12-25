import { describe, expect, it } from 'vitest';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import {
	drawStrokes,
	openNewDrawing,
	press,
	slideCount,
	slideRail,
	slidesPanelToggle,
	WIDE_WINDOW,
} from '@/test/browser/draw-window';

const thumbnail = () => slideRail().element().querySelector<HTMLImageElement>('li img');

/** Opens the panel on two slides, the second of which fades in. */
async function openTwoSlides() {
	await openNewDrawing(WIDE_WINDOW);
	await press(slidesPanelToggle());
	const newSlide = slideRail().getByRole('button', { name: 'New slide' });
	for (const count of [1, 2]) {
		await press(newSlide);
		await expect.poll(slideCount).toBe(count);
	}
}

describe('what runs beside the canvas while someone draws', () => {
	it('stops the sample on the picked arrival tile after it has played', async () => {
		await openTwoSlides();
		const samples = () =>
			document
				.querySelector('.effect-tile[data-picked="true"]')
				?.getAnimations({ subtree: true })
				.filter((animation) => animation instanceof CSSAnimation) ?? [];
		await expect.poll(() => samples().length).toBeGreaterThan(0);

		await expect.poll(() => samples().length, { timeout: 6000 }).toBe(0);
	});

	it('shows slides as bitmaps and redraws them once the drawing rests', async () => {
		await openTwoSlides();
		await expect.poll(() => thumbnail()?.src, { timeout: 4000 }).toMatch(/^data:image\/png/);
		const emptySlide = thumbnail()?.src;

		const { api, slides } = usePresentationEditorStore.getState();
		drawStrokes();
		const [firstSlide] = slides;
		api?.updateScene({
			elements: api.getSceneElements().map((element) =>
				element.type === 'line'
					? {
							...element,
							x: firstSlide.rect.x + 200,
							y: firstSlide.rect.y + 200,
							frameId: firstSlide.frameId,
							version: element.version + 1,
						}
					: element,
			),
		});

		await expect.poll(() => thumbnail()?.src, { timeout: 4000 }).not.toBe(emptySlide);
	});
});
