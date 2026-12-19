import type { PageMode } from '../model/export-options';
import type { ExportPage } from '../model/export-pages';

/** The drawing's name with an extension, such as "Roadmap.pdf". */
export function exportFileName(title: string, extension: string): string {
	return `${title.trim() || 'Presentation'}.${extension}`;
}

/**
 * The name of one page's picture. Numbers are padded so the pictures sort in
 * order: "Slide 02.png", or "Slide 02, click 3.png" for a page per click.
 */
export function pagePictureName(page: ExportPage, slideCount: number, pageMode: PageMode): string {
	const digits = String(slideCount).length;
	const slide = `Slide ${String(page.position.slideIndex + 1).padStart(digits, '0')}`;
	const click = pageMode === 'click' ? `, click ${page.position.clickIndex + 1}` : '';
	return `${slide}${click}.png`;
}
