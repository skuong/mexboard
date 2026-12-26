import type { convertToExcalidrawElements } from '@excalidraw/excalidraw';
import type { BinaryFileData } from '@excalidraw/excalidraw/types';
import { undoDarkTheme } from '../lib/dark-theme-pixels';

type ElementSkeleton = NonNullable<Parameters<typeof convertToExcalidrawElements>[0]>[number];
type Box = { x: number; y: number; width: number; height: number };

export const IMAGE_COLOR = [41, 60, 90];

/** The color an image of `IMAGE_COLOR` needs so that the dark theme's filter shows it right. */
export function recoloredImageColor() {
	const pixel = new Uint8ClampedArray([...IMAGE_COLOR, 255]);
	undoDarkTheme(pixel);
	return Array.from(pixel.subarray(0, 3));
}

export function plainImageFile(id: string): BinaryFileData {
	const canvas = document.createElement('canvas');
	canvas.width = 60;
	canvas.height = 40;
	const context = canvas.getContext('2d');
	if (!context) throw new Error('No canvas to draw the test image on');
	context.fillStyle = `rgb(${IMAGE_COLOR.join(' ')})`;
	context.fillRect(0, 0, canvas.width, canvas.height);
	return {
		id,
		mimeType: 'image/png',
		dataURL: canvas.toDataURL(),
		created: 1,
	} as BinaryFileData;
}

export const imageSkeleton = (file: BinaryFileData, box: Box) =>
	({ type: 'image', fileId: file.id, status: 'saved', ...box }) as ElementSkeleton;

export function middleColor(canvas: HTMLCanvasElement) {
	const pixel = canvas
		.getContext('2d')
		?.getImageData(Math.floor(canvas.width / 2), Math.floor(canvas.height / 2), 1, 1);
	return Array.from(pixel?.data.subarray(0, 3) ?? []);
}
