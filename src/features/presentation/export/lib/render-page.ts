import { exportToBlob, exportToSvg } from '@excalidraw/excalidraw';
import type { ExcalidrawFrameLikeElement } from '@excalidraw/excalidraw/element/types';
import { filesForDarkTheme } from '@/features/drawing-image-colors/lib/files-for-dark-theme';
import { isFrameElement } from '../../model/deck';
import { DARK_THEME_FILTER } from '../../player/lib/dark-theme-filter';
import type { ExportBackground } from '../model/export-options';
import type { ExportPage } from '../model/export-pages';
import { pageElements } from '../model/page-elements';
import type { ExportScene } from './export-scene';

/** Longest side of an exported picture, in pixels: sharp on a 4K screen or in print. */
const PICTURE_LONG_SIDE = 2560;

/** Draws a page as SVG, for the export preview. */
export async function renderPageSvg(
	scene: ExportScene,
	page: ExportPage,
	background: ExportBackground,
): Promise<SVGSVGElement> {
	const drawing = { ...pageExport(scene, page, background), skipInliningFonts: true };
	if (!drawing.appState.exportWithDarkMode) return exportToSvg(drawing);
	const svg = await exportToSvg({
		...drawing,
		files: await filesForDarkTheme(drawing.elements, drawing.files),
		appState: { ...drawing.appState, exportWithDarkMode: false },
	});
	svg.style.filter = DARK_THEME_FILTER;
	return svg;
}

/** Draws a page as a PNG picture, sharp enough to export unless a smaller size is asked for. */
export function renderPagePng(
	scene: ExportScene,
	page: ExportPage,
	background: ExportBackground,
	longSide = PICTURE_LONG_SIDE,
): Promise<Blob> {
	return exportToBlob({
		...pageExport(scene, page, background),
		mimeType: 'image/png',
		maxWidthOrHeight: longSide,
	});
}

/** What both drawings share: the page's shapes, cropped to its frame, on the chosen background. */
function pageExport(scene: ExportScene, page: ExportPage, background: ExportBackground) {
	const elements = pageElements(scene.elements, scene.slides, page);
	const frame = elements.find(
		(element): element is ExcalidrawFrameLikeElement =>
			element.id === page.slide.frameId && isFrameElement(element),
	);
	return {
		elements,
		files: scene.files,
		exportingFrame: frame ?? null,
		exportPadding: 0,
		appState: {
			exportBackground: background !== 'none',
			viewBackgroundColor: background === 'white' ? '#ffffff' : scene.viewBackgroundColor,
			exportWithDarkMode: background === 'asShown' && scene.theme === 'dark',
		},
	};
}
