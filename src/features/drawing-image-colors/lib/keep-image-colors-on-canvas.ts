import { pictureForDarkTheme } from './picture-for-dark-theme';

const EXCALIDRAW_IMAGE_FILTER = 'invert(100%) hue-rotate(180deg) saturate(1.25)';

/**
 * Excalidraw darkens the whole canvas and gives images a canvas filter that
 * cancels it out. WebKit, the web view on Linux and macOS, has no canvas
 * filters and would show images inverted, so a recolored image is drawn instead.
 */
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
