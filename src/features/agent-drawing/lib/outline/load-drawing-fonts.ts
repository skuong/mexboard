import { convertToExcalidrawElements, exportToCanvas } from '@excalidraw/excalidraw';

let fontsLoading: Promise<void> | null = null;

/**
 * Loads Excalidraw's hand-drawn font into this window before text is
 * measured. The main window never shows a canvas, so nothing else loads it,
 * and text measured in a stand-in font would be the wrong width. Drawing a
 * tiny picture is how Excalidraw's own exporter loads its fonts.
 */
export function loadDrawingFonts(): Promise<void> {
	if (fontsLoading) return fontsLoading;
	const loading = exportToCanvas({
		elements: convertToExcalidrawElements([{ type: 'text', x: 0, y: 0, text: 'Aa' }]),
		files: null,
	}).then(
		() => undefined,
		// Without the font, text is measured in a stand-in font: a little off, not broken.
		() => undefined,
	);
	fontsLoading = loading;
	return loading;
}
