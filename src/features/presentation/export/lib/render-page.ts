import { exportToBlob, exportToCanvas, exportToSvg } from '@excalidraw/excalidraw';
import type { ExcalidrawFrameLikeElement } from '@excalidraw/excalidraw/element/types';
import { applyDarkTheme } from '@/features/drawing-image-colors/lib/dark-theme-pixels';
import { filesForDarkTheme } from '@/features/drawing-image-colors/lib/files-for-dark-theme';
import { recolorCanvas } from '@/features/drawing-image-colors/lib/recolor-canvas';
import { canvasToBlob } from '@/lib/canvas-to-blob';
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
	const svg = await exportToSvg(await readyToDarken(drawing));
	svg.style.filter = DARK_THEME_FILTER;
	return svg;
}

/** Draws a page as a PNG picture, sharp enough to export unless a smaller size is asked for. */
export async function renderPagePng(
	scene: ExportScene,
	page: ExportPage,
	background: ExportBackground,
	longSide = PICTURE_LONG_SIDE,
): Promise<Blob> {
	const drawing = { ...pageExport(scene, page, background), maxWidthOrHeight: longSide };
	if (!drawing.appState.exportWithDarkMode || hasCanvasFilters()) {
		return exportToBlob({ ...drawing, mimeType: 'image/png' });
	}
	const canvas = await exportToCanvas(await readyToDarken(drawing));
	recolorCanvas(canvas, applyDarkTheme);
	return canvasToBlob(canvas);
}

/** Excalidraw darkens a picture with a canvas filter, which WebKit doesn't have. */
function hasCanvasFilters() {
	return 'filter' in CanvasRenderingContext2D.prototype;
}

/** The page in its light colors, with images that come through the dark theme's filter right. */
async function readyToDarken<Drawing extends ReturnType<typeof pageExport>>(drawing: Drawing) {
	return {
		...drawing,
		files: await filesForDarkTheme(drawing.elements, drawing.files),
		appState: { ...drawing.appState, exportWithDarkMode: false },
	};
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
