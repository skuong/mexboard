import { convertToExcalidrawElements, exportToCanvas } from '@excalidraw/excalidraw';
import { SLIDE_FONTS, type SlideFont } from './theme/slide-font';

const SAMPLE_TEXT = 'Aa';

const loadingFonts = new Map<SlideFont, Promise<void>>();

const measureInStandInFont = () => undefined;

export async function loadDrawingFonts(fonts: readonly SlideFont[]): Promise<void> {
	await Promise.all(fonts.map(loadFont));
}

function loadFont(font: SlideFont): Promise<void> {
	const alreadyLoading = loadingFonts.get(font);
	if (alreadyLoading) return alreadyLoading;
	const loading = addFontToPage(font)
		.then(() => document.fonts.load(`16px ${SLIDE_FONTS[font].css}`, SAMPLE_TEXT))
		.then(() => undefined, measureInStandInFont);
	loadingFonts.set(font, loading);
	return loading;
}

function addFontToPage(font: SlideFont): Promise<HTMLCanvasElement> {
	const fontFamily = SLIDE_FONTS[font].excalidrawId;
	return exportToCanvas({
		elements: convertToExcalidrawElements([
			{ type: 'text', x: 0, y: 0, text: SAMPLE_TEXT, fontFamily },
		]),
		files: null,
	});
}
