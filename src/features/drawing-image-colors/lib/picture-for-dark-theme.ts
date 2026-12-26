import { undoDarkTheme } from './dark-theme-pixels';
import { recolorCanvas } from './recolor-canvas';

const pictures = new WeakMap<HTMLImageElement, HTMLCanvasElement>();

export function pictureForDarkTheme(image: HTMLImageElement): HTMLCanvasElement {
	const known = pictures.get(image);
	if (known) return known;
	const picture = document.createElement('canvas');
	picture.width = image.naturalWidth;
	picture.height = image.naturalHeight;
	picture.getContext('2d')?.drawImage(image, 0, 0);
	recolorCanvas(picture, undoDarkTheme);
	pictures.set(image, picture);
	return picture;
}
