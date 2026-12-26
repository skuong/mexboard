import { CaptureUpdateAction, convertToExcalidrawElements } from '@excalidraw/excalidraw';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { openNewDrawing, WIDE_WINDOW } from '@/test/browser/draw-window';
import {
	imageSkeleton,
	middleColor,
	plainImageFile,
	recoloredImageColor,
} from '../testing/plain-image';

const canvasPrototype = CanvasRenderingContext2D.prototype;
const canvasFilter = Object.getOwnPropertyDescriptor(canvasPrototype, 'filter');

function removeCanvasFilters() {
	Reflect.deleteProperty(canvasPrototype, 'filter');
}

beforeEach(() => localStorage.setItem('theme', 'dark'));

afterEach(() => {
	localStorage.removeItem('theme');
	if (canvasFilter) Object.defineProperty(canvasPrototype, 'filter', canvasFilter);
});

function placeImageOverTheCanvas() {
	const { api } = usePresentationEditorStore.getState();
	if (!api) throw new Error('The canvas is not ready');
	const file = plainImageFile('photo');
	const box = { x: 0, y: 0, width: 600, height: 400 };
	const elements = convertToExcalidrawElements([imageSkeleton(file, box)]);
	api.addFiles([file]);
	api.updateScene({ elements, captureUpdate: CaptureUpdateAction.NEVER });
	api.scrollToContent(elements, { animate: false });
}

function drawingCanvas() {
	const canvas = document.querySelector<HTMLCanvasElement>('.excalidraw canvas.static');
	if (!canvas) throw new Error('The canvas is not on the page');
	return canvas;
}

it.each([
	['has canvas filters', () => {}],
	['has none, like WebKit', removeCanvasFilters],
])('keeps an image’s colors on the canvas when the web view %s', async (_webView, prepare) => {
	prepare();
	await openNewDrawing(WIDE_WINDOW);
	placeImageOverTheCanvas();
	await expect.poll(() => middleColor(drawingCanvas())).toEqual(recoloredImageColor());
});
