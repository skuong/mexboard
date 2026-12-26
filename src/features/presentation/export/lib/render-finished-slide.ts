import { lastClickIndex } from '../../model/deck-position';
import type { ExportScene } from './export-scene';
import { renderPagePng } from './render-page';

/** A slide as it looks once all its builds have played, `longSide` pixels at its longest. */
export async function renderFinishedSlidePng(
	scene: ExportScene,
	slideIndex: number,
	longSide: number,
): Promise<Blob> {
	const slide = scene.slides[slideIndex];
	if (!slide) throw new Error(`There is no slide ${slideIndex + 1}.`);
	const position = { slideIndex, clickIndex: lastClickIndex(slide) };
	return renderPagePng(scene, { slide, position }, 'asShown', longSide);
}
