import type { ExportScene } from '../lib/export-scene';
import { pagePicture } from '../lib/page-picture';
import { pngSize } from '../lib/png-size';
import type { ExportOptions } from '../model/export-options';
import type { ExportPage } from '../model/export-pages';

const PAGE_WIDTH_POINTS = 960;

export async function exportPdf(
	scene: ExportScene,
	pages: readonly ExportPage[],
	options: ExportOptions,
): Promise<Uint8Array> {
	const { jsPDF } = await import('jspdf');
	let pdf: InstanceType<typeof jsPDF> | null = null;

	for (const page of pages) {
		const picture = await pagePicture(scene, page, options);
		const { width, height } = pngSize(picture);
		const size = [PAGE_WIDTH_POINTS, (PAGE_WIDTH_POINTS * height) / width];
		const orientation = width >= height ? 'landscape' : 'portrait';
		if (pdf) pdf.addPage(size, orientation);
		else pdf = new jsPDF({ unit: 'pt', format: size, orientation, compress: true });
		pdf.addImage(picture, 'PNG', 0, 0, size[0], size[1]);
	}
	if (!pdf) throw new Error('There are no slides to export.');
	pdf.setProperties({ title: scene.title, creator: 'Mexboard' });
	return new Uint8Array(pdf.output('arraybuffer'));
}
