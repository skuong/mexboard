import { convertToExcalidrawElements, exportToCanvas } from '@excalidraw/excalidraw';
import { SLIDE_FONTS, type SlideFont } from './theme/slide-font';

const loadingFonts = new Map<SlideFont, Promise<void>>();

const measureInStandInFont = () => undefined;

export async function loadDrawingFonts(fonts: readonly SlideFont[]): Promise<void> {
	await Promise.all(fonts.map(loadFont));
}

function loadFont(font: SlideFont): Promise<void> {
	const alreadyLoading = loadingFonts.get(font);
	if (alreadyLoading) return alreadyLoading;
	const fontFamily = SLIDE_FONTS[font].excalidrawId;
	const loading = exportToCanvas({
		elements: convertToExcalidrawElements([{ type: 'text', x: 0, y: 0, text: 'Aa', fontFamily }]),
		files: null,
	}).then(() => undefined, measureInStandInFont);
	loadingFonts.set(font, loading);
	return loading;
}
