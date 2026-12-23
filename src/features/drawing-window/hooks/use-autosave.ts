import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { useEffect } from 'react';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { useDrawingWindowStore } from '../stores/drawing-window-store';

/** How long editing has to pause before a named drawing saves itself. */
const AUTOSAVE_DELAY_MS = 1200;

type AutosaveOptions = {
	api: ExcalidrawImperativeAPI | null;
	hasUnsavedChanges: () => boolean;
	/** Saves under the drawing's current name. */
	saveUnderCurrentName: () => Promise<unknown>;
};

/**
 * Saves a named drawing a moment after each change, and keeps the save status
 * beside its name current. Unnamed drawings wait until someone names them.
 */
export function useAutosave({ api, hasUnsavedChanges, saveUnderCurrentName }: AutosaveOptions) {
	useEffect(() => {
		if (!api) return;
		let timer: number | undefined;

		// Excalidraw calls this for selection and scrolling too, so only real edits count.
		const unsubscribe = api.onChange(() => {
			const named = usePresentationEditorStore.getState().drawingFileName !== null;
			if (!named || !hasUnsavedChanges()) return;
			const { saveStatus, setSaveStatus } = useDrawingWindowStore.getState();
			if (saveStatus !== 'saving') setSaveStatus('edited');
			window.clearTimeout(timer);
			timer = window.setTimeout(() => void saveUnderCurrentName(), AUTOSAVE_DELAY_MS);
		});
		return () => {
			unsubscribe();
			window.clearTimeout(timer);
		};
	}, [api, hasUnsavedChanges, saveUnderCurrentName]);
}
