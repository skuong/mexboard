import { getCurrentWindow } from '@tauri-apps/api/window';
import { useEffect } from 'react';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { useDrawingWindowStore } from '../stores/drawing-window-store';

/** Follows the drawing's file when it is renamed or deleted from elsewhere in Mexboard. */
export function useFileEvents(onDeleted: () => void) {
	useEffect(() => {
		const appWindow = getCurrentWindow();
		const editor = () => usePresentationEditorStore.getState();
		const subscriptions = [
			appWindow.listen<{ from: string; to: string }>('drawing::renamed', (event) => {
				if (editor().drawingFileName === event.payload.from)
					editor().setDrawingFileName(event.payload.to);
			}),
			appWindow.listen<string>('drawing::deleted', (event) => {
				if (editor().drawingFileName !== event.payload) return;
				// Keep the canvas, but treat it as a new, unsaved drawing.
				editor().setDrawingFileName(null);
				useDrawingWindowStore.getState().setSaveStatus('unnamed');
				onDeleted();
			}),
		];
		return () => {
			for (const subscription of subscriptions) void subscription.then((unlisten) => unlisten());
		};
	}, [onDeleted]);
}
