import type { DataURL } from '@excalidraw/excalidraw/types';
import { blobToBase64 } from '@/features/drawing-files/lib/blob-to-base64';
import { toSvgDataUri } from '@/features/icons/thesvg/use-thesvg-svg';
import { chooseLogoTreatment } from './logo-treatment';

export type LogoPicture = {
	dataURL: DataURL;
	mimeType: 'image/svg+xml' | 'image/png';
	width: number;
	height: number;
};

const PICTURE_SIZE = 640;
const SAMPLE_SIZE = 96;
const TILE_PADDING = 0.14;
const TILE_ROUNDNESS = 0.16;
const TILE_COLORS = { onLightTile: '#ffffff', onDarkTile: '#1e1e1e' } as const;

/**
 * A logo as a picture for a drawing. Excalidraw turns SVGs around in the dark
 * theme and leaves PNGs alone, so black logos stay SVG and colorful ones become PNG.
 */
export async function logoPicture(svg: string): Promise<LogoPicture> {
	const sized = withSize(svg);
	const image = new Image();
	image.src = toSvgDataUri(sized.svg);
	await image.decode();

	const treatment = chooseLogoTreatment(samplePixels(image, sized));
	if (treatment === 'oneInk') {
		const mimeType = 'image/svg+xml';
		const base64 = await blobToBase64(new Blob([sized.svg], { type: mimeType }));
		const dataURL = `data:${mimeType};base64,${base64}` as DataURL;
		return { dataURL, mimeType, width: sized.width, height: sized.height };
	}
	const tile = treatment === 'keepsColors' ? null : TILE_COLORS[treatment];
	const canvas = drawLogo(image, sized, tile);
	const dataURL = canvas.toDataURL('image/png') as DataURL;
	return { dataURL, mimeType: 'image/png', width: canvas.width, height: canvas.height };
}

type SizedSvg = { svg: string; width: number; height: number };

/** WebKit draws an SVG without a width and height as nothing. */
function withSize(svg: string): SizedSvg {
	const root = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
	if (root.tagName !== 'svg') throw new Error("theSVG's file can't be read as a picture");
	const [, , viewWidth, viewHeight] = (root.getAttribute('viewBox') ?? '').split(/[\s,]+/);
	const width = Number(viewWidth) || Number.parseFloat(root.getAttribute('width') ?? '') || 100;
	const height = Number(viewHeight) || Number.parseFloat(root.getAttribute('height') ?? '') || 100;
	for (const unsafe of root.querySelectorAll('script, foreignObject')) unsafe.remove();
	const scale = PICTURE_SIZE / Math.max(width, height);
	const size = { width: Math.round(width * scale), height: Math.round(height * scale) };
	if (!root.hasAttribute('viewBox')) root.setAttribute('viewBox', `0 0 ${width} ${height}`);
	root.setAttribute('width', String(size.width));
	root.setAttribute('height', String(size.height));
	return { svg: new XMLSerializer().serializeToString(root), ...size };
}

function samplePixels(image: HTMLImageElement, { width, height }: SizedSvg): ImageData {
	const scale = SAMPLE_SIZE / Math.max(width, height);
	const size = [Math.ceil(width * scale), Math.ceil(height * scale)] as const;
	const context = newCanvas(...size);
	context.drawImage(image, 0, 0, ...size);
	return context.getImageData(0, 0, ...size);
}

function drawLogo(
	image: HTMLImageElement,
	{ width, height }: SizedSvg,
	tileColor: string | null,
): HTMLCanvasElement {
	const padding = tileColor ? Math.round(Math.max(width, height) * TILE_PADDING) : 0;
	const context = newCanvas(width + 2 * padding, height + 2 * padding);
	const { canvas } = context;
	if (tileColor) {
		context.fillStyle = tileColor;
		context.beginPath();
		const radius = Math.min(canvas.width, canvas.height) * TILE_ROUNDNESS;
		context.roundRect(0, 0, canvas.width, canvas.height, radius);
		context.fill();
	}
	context.drawImage(image, padding, padding, width, height);
	return canvas;
}

function newCanvas(width: number, height: number): CanvasRenderingContext2D {
	const canvas = document.createElement('canvas');
	Object.assign(canvas, { width, height });
	const context = canvas.getContext('2d');
	if (!context) throw new Error("This window can't draw pictures");
	return context;
}
