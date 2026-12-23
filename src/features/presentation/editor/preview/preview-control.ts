import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { lastClickIndex } from '../../model/deck-position';
import { prepareShow } from '../../player/lib/prepare-show';
import { createSnapshot } from '../lib/create-snapshot';
import { useSlidePreviewStore } from './slide-preview-store';

const store = () => useSlidePreviewStore.getState();

/**
 * Plays a slide in place: its arrival from the slide before, then each click.
 * Skipped slides don't play, so they can't be previewed.
 */
export async function startPreview(api: ExcalidrawImperativeAPI, frameId: string) {
	store().setPreview({
		frameId,
		show: null,
		position: { slideIndex: 0, clickIndex: 0 },
		autoPlaying: true,
	});
	const show = await prepareShow(createSnapshot(api, frameId));
	const slideIndex = show.slides.findIndex((slide) => slide.frameId === frameId);
	if (store().preview?.frameId !== frameId || slideIndex < 0) return;
	const previous = show.slides[slideIndex - 1];
	// Start on the end of the slide before, so the arrival plays too.
	const start = previous
		? { slideIndex: slideIndex - 1, clickIndex: lastClickIndex(previous) }
		: { slideIndex, clickIndex: 0 };
	store().updatePreview({ show, position: start });
	if (previous) window.setTimeout(() => stepPreview(1), 250);
}

/** Moves the preview one click forward or back, staying on the previewed slide. */
export function stepPreview(direction: -1 | 1) {
	const preview = store().preview;
	if (!preview?.show) return;
	const slideIndex = preview.show.slides.findIndex((slide) => slide.frameId === preview.frameId);
	const slide = preview.show.slides[slideIndex];
	const onSlide = preview.position.slideIndex === slideIndex;
	const clickIndex = onSlide ? preview.position.clickIndex + direction : 0;
	if (!slide || clickIndex < 0 || clickIndex > lastClickIndex(slide)) return;
	store().updatePreview({ position: { slideIndex, clickIndex } });
}

export const stopPreview = () => store().setPreview(null);

/** Stops the clicks from advancing by themselves, once someone steps by hand. */
export const holdPreview = () => store().updatePreview({ autoPlaying: false });
