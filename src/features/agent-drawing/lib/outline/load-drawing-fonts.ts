import { convertToExcalidrawElements, exportToCanvas } from '@excalidraw/excalidraw';

let fontsLoading: Promise<void> | null = null;

export function loadDrawingFonts(): Promise<void> {
	if (fontsLoading) return fontsLoading;
	const loading = exportToCanvas({
		elements: convertToExcalidrawElements([{ type: 'text', x: 0, y: 0, text: 'Aa' }]),
		files: null,
	}).then(
		() => undefined,
		() => undefined,
	);
	fontsLoading = loading;
	return loading;
}
