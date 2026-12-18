import { exportToSvg } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';

const FONT_STYLE_ID = 'presentation-scene-fonts';

/**
 * Adds the drawing's hand-drawn fonts to this window once, so text in every
 * layer can use them without each layer carrying its own copy.
 */
export async function loadSceneFonts(elements: readonly ExcalidrawElement[]) {
	const texts = elements.filter((element) => element.type === 'text');
	if (texts.length === 0 || document.getElementById(FONT_STYLE_ID)) return;

	const svg = await exportToSvg({ elements: texts, files: null, exportPadding: 0 });
	const fontFaces = svg.querySelector('style.style-fonts')?.textContent ?? '';
	const style = document.createElement('style');
	style.id = FONT_STYLE_ID;
	style.textContent = fontFaces;
	document.head.append(style);
	await document.fonts.ready;
}
