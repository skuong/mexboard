import type { PageMode } from '../model/export-options';
import type { ExportPage } from '../model/export-pages';

export function exportFileName(title: string, extension: string): string {
	return `${title.trim() || 'Presentation'}.${extension}`;
}

export function pagePictureName(page: ExportPage, slideCount: number, pageMode: PageMode): string {
	const digits = String(slideCount).length;
	const slide = `Slide ${String(page.position.slideIndex + 1).padStart(digits, '0')}`;
	const click = pageMode === 'click' ? `, click ${page.position.clickIndex + 1}` : '';
	return `${slide}${click}.png`;
}
