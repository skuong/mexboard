import { pictureForDarkTheme } from './picture-for-dark-theme';

const EXCALIDRAW_IMAGE_FILTER = 'invert(100%) hue-rotate(180deg) saturate(1.25)';

export function keepImageColorsOnCanvas() {
	const canvas = CanvasRenderingContext2D.prototype;
	const drawImage = canvas.drawImage;
	canvas.drawImage = function (
		this: CanvasRenderingContext2D,
		source: CanvasImageSource,
		...placement: number[]
	) {
		if (this.filter !== EXCALIDRAW_IMAGE_FILTER || !(source instanceof HTMLImageElement)) {
			Reflect.apply(drawImage, this, [source, ...placement]);
			return;
		}
		this.filter = 'none';
		Reflect.apply(drawImage, this, [pictureForDarkTheme(source), ...placement]);
	};
}
