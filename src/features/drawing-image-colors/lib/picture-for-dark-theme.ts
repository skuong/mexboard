import { undoDarkTheme } from './undo-dark-theme';

const pictures = new WeakMap<HTMLImageElement, HTMLCanvasElement>();

export function pictureForDarkTheme(image: HTMLImageElement): HTMLCanvasElement {
	const known = pictures.get(image);
	if (known) return known;
	const picture = recolor(image);
	pictures.set(image, picture);
	return picture;
}

function recolor(image: HTMLImageElement): HTMLCanvasElement {
	const canvas = document.createElement('canvas');
	canvas.width = image.naturalWidth;
	canvas.height = image.naturalHeight;
	const context = canvas.getContext('2d');
	if (!context) throw new Error('Could not recolor an image for the dark theme');
	context.drawImage(image, 0, 0);
	const content = context.getImageData(0, 0, canvas.width, canvas.height);
	undoDarkTheme(content.data);
	context.putImageData(content, 0, 0);
	return canvas;
}
