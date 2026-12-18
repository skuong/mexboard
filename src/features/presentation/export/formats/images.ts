import { zipSync } from 'fflate';
import { blobBytes } from '../lib/export-file';
import type { ExportScene } from '../lib/export-scene';
import { pagePictureName } from '../lib/file-names';
import { renderPagePng } from '../lib/render-page';
import type { ExportOptions } from '../model/export-options';
import type { ExportPage } from '../model/export-pages';

/** A zip with a PNG picture of each page. */
export async function exportImages(
	scene: ExportScene,
	pages: readonly ExportPage[],
	options: ExportOptions,
): Promise<Uint8Array> {
	const pictures: Record<string, Uint8Array> = {};
	for (const page of pages) {
		const name = pagePictureName(page, scene.slides.length, options.pageMode);
		pictures[name] = await blobBytes(await renderPagePng(scene, page, options.background));
	}
	// PNG pictures are compressed already, so the zip only stores them.
	return zipSync(pictures, { level: 0 });
}
