import { convertToExcalidrawElements } from '@excalidraw/excalidraw';
import { afterEach, describe, expect, it } from 'vitest';
import {
	removeCanvasFilters,
	restoreCanvasFilters,
} from '@/features/drawing-image-colors/testing/canvas-filters';
import {
	IMAGE_COLOR,
	imageSkeleton,
	plainImageFile,
} from '@/features/drawing-image-colors/testing/plain-image';
import { buildDeck } from '../../model/deck';
import type { ExportBackground } from '../model/export-options';
import { exportPages } from '../model/export-pages';
import type { ExportScene } from './export-scene';
import { renderPagePng } from './render-page';

const DARK_PAPER = [18, 18, 18];
const WHITE_PAPER = [255, 255, 255];

/** A slide with an image in its middle and bare paper around it. */
function darkScene(): ExportScene {
	const photo = plainImageFile('photo');
	const [image, frame] = convertToExcalidrawElements([
		imageSkeleton(photo, { x: 60, y: 30, width: 40, height: 30 }),
		{ type: 'frame', id: 'slide', children: [], x: 0, y: 0, width: 160, height: 90 },
	]);
	const elements = [{ ...image, frameId: frame.id }, frame];
	return {
		title: 'Deck',
		elements,
		files: { photo },
		theme: 'dark',
		viewBackgroundColor: '#ffffff',
		slides: buildDeck(elements),
	};
}

async function exportedColors(background: ExportBackground) {
	const scene = darkScene();
	const [page] = exportPages(scene.slides, 'slide');
	const picture = await createImageBitmap(await renderPagePng(scene, page, background, 160));
	const context = new OffscreenCanvas(picture.width, picture.height).getContext('2d');
	if (!context) throw new Error('No canvas to read the picture on');
	context.drawImage(picture, 0, 0);
	const colorAt = (x: number, y: number) =>
		Array.from(context.getImageData(x, y, 1, 1).data.subarray(0, 3));
	return { paper: colorAt(8, 8), image: colorAt(80, 45) };
}

/** Web views round the dark theme's filter differently. */
function expectColor(color: number[], expected: number[]) {
	color.forEach((channel, index) => {
		expect(Math.abs(channel - expected[index])).toBeLessThanOrEqual(2);
	});
}

afterEach(restoreCanvasFilters);

describe.each([
	['has canvas filters', () => {}],
	['has none, like WebKit', removeCanvasFilters],
])('renderPagePng when the web view %s', (_webView, prepare) => {
	it('exports a dark slide as dark, with its image’s own colors', async () => {
		prepare();
		const { paper, image } = await exportedColors('asShown');
		expectColor(paper, DARK_PAPER);
		expectColor(image, IMAGE_COLOR);
	});

	it('keeps white paper when asked for', async () => {
		prepare();
		const { paper, image } = await exportedColors('white');
		expectColor(paper, WHITE_PAPER);
		expectColor(image, IMAGE_COLOR);
	});
});
