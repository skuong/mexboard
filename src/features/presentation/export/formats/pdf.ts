import type { ExportScene } from '../lib/export-scene';
import { pagePicture } from '../lib/page-picture';
import { pngSize } from '../lib/png-size';
import type { ExportOptions } from '../model/export-options';
import type { ExportPage } from '../model/export-pages';

/** Width of every PDF page, in points: about the size of a printed slide. */
const PAGE_WIDTH = 960;

/**
 * A PDF with a page for each export page, each a sharp picture of the slide.
 * Pages take each slide's own shape, made taller where notes sit under them.
 */
export async function exportPdf(
	scene: ExportScene,
	pages: readonly ExportPage[],
	options: ExportOptions,
): Promise<Uint8Array> {
	// Loaded only when someone exports a PDF, so the drawing window opens fast.
	const { jsPDF } = await import('jspdf');
	let pdf: InstanceType<typeof jsPDF> | null = null;

	for (const page of pages) {
		const picture = await pagePicture(scene, page, options);
		const { width, height } = pngSize(picture);
		const size = [PAGE_WIDTH, (PAGE_WIDTH * height) / width];
		const orientation = width >= height ? 'landscape' : 'portrait';
		if (pdf) pdf.addPage(size, orientation);
		else pdf = new jsPDF({ unit: 'pt', format: size, orientation, compress: true });
		pdf.addImage(picture, 'PNG', 0, 0, size[0], size[1]);
	}
	if (!pdf) throw new Error('There are no slides to export.');
	pdf.setProperties({ title: scene.title, creator: 'Mexboard' });
	return new Uint8Array(pdf.output('arraybuffer'));
}
