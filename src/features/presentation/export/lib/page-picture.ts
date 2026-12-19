import type { ExportBackground } from '../model/export-options';
import type { ExportPage } from '../model/export-pages';
import { blobBytes } from './export-file';
import type { ExportScene } from './export-scene';
import { withNotesBand } from './notes-band';
import { renderPagePng } from './render-page';

type PagePictureOptions = { background: ExportBackground; includeNotes: boolean };

/** A page's PNG picture, with the slide's speaker notes under it when asked for and written. */
export async function pagePicture(
	scene: ExportScene,
	page: ExportPage,
	{ background, includeNotes }: PagePictureOptions,
): Promise<Uint8Array> {
	const picture = await renderPagePng(scene, page, background);
	const notes = page.slide.settings.notes.trim();
	return blobBytes(includeNotes && notes ? await withNotesBand(picture, notes) : picture);
}
