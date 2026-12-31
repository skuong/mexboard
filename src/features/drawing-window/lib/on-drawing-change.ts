import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { useKeptColorsStore } from '@/features/kept-colors/stores/kept-colors-store';

/** Calls `onChange` for the canvas and for the settings saved with it. Returns how to stop. */
export function onDrawingChange(api: ExcalidrawImperativeAPI, onChange: () => void) {
	const stopCanvasUpdates = api.onChange(onChange);
	const stopSettingsUpdates = useKeptColorsStore.subscribe(onChange);
	return () => {
		stopCanvasUpdates();
		stopSettingsUpdates();
	};
}
