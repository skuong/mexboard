import { fitRect } from '../../player/lib/camera';
import { toBase64 } from '../lib/base64';
import type { ExportScene } from '../lib/export-scene';
import { pagePicture } from '../lib/page-picture';
import { pngSize } from '../lib/png-size';
import type { ExportOptions } from '../model/export-options';
import type { ExportPage } from '../model/export-pages';

const SLIDE_WIDTH_INCHES = 13.333;
const LETTERBOX_COLOR = '000000';

export async function exportPowerPoint(
	scene: ExportScene,
	pages: readonly ExportPage[],
	options: ExportOptions,
): Promise<Uint8Array> {
	const first = pages[0];
	if (!first) throw new Error('There are no slides to export.');
	const { default: PptxGenJS } = await import('pptxgenjs');
	const deck = new PptxGenJS();
	const size = { width: SLIDE_WIDTH_INCHES, height: SLIDE_WIDTH_INCHES * aspect(first) };
	deck.defineLayout({ name: 'MEXBOARD', ...size });
	deck.layout = 'MEXBOARD';
	deck.title = scene.title;

	for (const page of pages) {
		const picture = await pagePicture(scene, page, { ...options, includeNotes: false });
		const placed = fitRect(size, { x: 0, y: 0, ...pngSize(picture) });
		const slide = deck.addSlide();
		slide.background = { color: LETTERBOX_COLOR };
		slide.addImage({
			data: `image/png;base64,${toBase64(picture)}`,
			x: placed.x,
			y: placed.y,
			w: placed.width,
			h: placed.height,
		});
		const notes = page.slide.settings.notes.trim();
		if (options.includeNotes && notes) slide.addNotes(notes);
	}
	return (await deck.write({ outputType: 'uint8array' })) as Uint8Array;
}

function aspect(page: ExportPage): number {
	return page.slide.rect.height / page.slide.rect.width;
}
