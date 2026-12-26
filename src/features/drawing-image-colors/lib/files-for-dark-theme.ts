import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFileData, BinaryFiles } from '@excalidraw/excalidraw/types';
import { blobToBase64 } from '@/features/drawing-files/lib/blob-to-base64';
import { canvasToBlob } from '@/lib/canvas-to-blob';
import { pictureForDarkTheme } from './picture-for-dark-theme';

const JPEG_QUALITY = 0.92;

const recoloredFiles = new WeakMap<BinaryFileData, Promise<BinaryFileData>>();

/** For showing only: a saved drawing must keep the original files. */
export async function filesForDarkTheme(
	elements: readonly ExcalidrawElement[],
	files: BinaryFiles,
): Promise<BinaryFiles> {
	const fileIds = new Set(
		elements.flatMap((element) => (element.type === 'image' && element.fileId) || []),
	);
	const shownFiles = [...fileIds].flatMap((id) => files[id] ?? []);
	const recolored = await Promise.all(shownFiles.map(recolorOnce));
	return Object.fromEntries(recolored.map((file) => [file.id, file]));
}

function recolorOnce(file: BinaryFileData): Promise<BinaryFileData> {
	const known = recoloredFiles.get(file);
	if (known) return known;
	const recolored = recolorFile(file).catch((error) => {
		console.warn('Could not recolor an image for the dark theme', error);
		return file;
	});
	recoloredFiles.set(file, recolored);
	return recolored;
}

async function recolorFile(file: BinaryFileData): Promise<BinaryFileData> {
	// Excalidraw lets the dark theme change an SVG's colors, like the shapes around it.
	if (file.mimeType === 'image/svg+xml') return file;
	const image = new Image();
	image.src = file.dataURL;
	await image.decode();
	const blob = await canvasToBlob(pictureForDarkTheme(image), file.mimeType, JPEG_QUALITY);
	const dataURL = `data:${blob.type};base64,${await blobToBase64(blob)}`;
	return { ...file, dataURL: dataURL as BinaryFileData['dataURL'] };
}
