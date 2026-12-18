import { exportImages } from '../formats/images';
import { exportPdf } from '../formats/pdf';
import { exportPowerPoint } from '../formats/power-point';
import { exportWebPage } from '../formats/web-page';
import { type ExportOptions, optionsForFormat } from '../model/export-options';
import { exportPages } from '../model/export-pages';
import type { ExportFile } from './export-file';
import type { ExportScene } from './export-scene';
import { exportFileName } from './file-names';

/** Makes the export the options describe, ready to save. */
export async function runExport(scene: ExportScene, chosen: ExportOptions): Promise<ExportFile> {
	const options = optionsForFormat(chosen);
	const pages = exportPages(scene.slides, options.pageMode);
	const named = (extension: string) => (bytes: Uint8Array) => ({
		name: exportFileName(scene.title, extension),
		bytes,
	});
	switch (options.format) {
		case 'pdf':
			return exportPdf(scene, pages, options).then(named('pdf'));
		case 'images':
			return exportImages(scene, pages, options).then(named('zip'));
		case 'powerPoint':
			return exportPowerPoint(scene, pages, options).then(named('pptx'));
		case 'webPage':
			return exportWebPage(scene).then(named('html'));
		case 'video':
			throw new Error('Video export is not ready yet.');
	}
}
