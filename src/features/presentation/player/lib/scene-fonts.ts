import { exportToSvg } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';

const FONT_STYLE_ID = 'presentation-scene-fonts';

export async function sceneFontFaces(elements: readonly ExcalidrawElement[]): Promise<string> {
	const texts = elements.filter((element) => element.type === 'text');
	if (texts.length === 0) return '';
	const svg = await exportToSvg({ elements: texts, files: null, exportPadding: 0 });
	return svg.querySelector('style.style-fonts')?.textContent ?? '';
}

export async function loadSceneFonts(elements: readonly ExcalidrawElement[]) {
	if (document.getElementById(FONT_STYLE_ID)) return;
	const fontFaces = await sceneFontFaces(elements);
	if (!fontFaces) return;
	const style = document.createElement('style');
	style.id = FONT_STYLE_ID;
	style.textContent = fontFaces;
	document.head.append(style);
	await document.fonts.ready;
}
