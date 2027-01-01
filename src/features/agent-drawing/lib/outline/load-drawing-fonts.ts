import { convertToExcalidrawElements, exportToCanvas } from '@excalidraw/excalidraw';

let fontsLoading: Promise<void> | null = null;

const measureInStandInFont = () => undefined;

export function loadDrawingFonts(): Promise<void> {
	if (fontsLoading) return fontsLoading;
	const loading = exportToCanvas({
		elements: convertToExcalidrawElements([{ type: 'text', x: 0, y: 0, text: 'Aa' }]),
		files: null,
	}).then(() => undefined, measureInStandInFont);
	fontsLoading = loading;
	return loading;
}
