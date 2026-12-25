import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { useEffect } from 'react';
import type { DrawingDocument } from './use-drawing-document';

/** How long editing has to pause before a named drawing saves itself. */
const AUTOSAVE_DELAY_MS = 1200;

type AutosaveOptions = {
	api: ExcalidrawImperativeAPI | null;
	drawing: DrawingDocument;
	enabled: boolean;
};

/**
 * Saves a named drawing a moment after each change, for people who turned that
 * on. Unnamed drawings wait until someone names them.
 */
export function useAutosave({ api, drawing, enabled }: AutosaveOptions) {
	const { hasUnsavedEdits, saveQuickly, saveUnderCurrentName } = drawing;

	useEffect(() => {
		if (!api || !enabled) return;
		let timer: number | undefined;

		const autosave = () => {
			if (!hasUnsavedEdits()) return;
			void (document.hasFocus() ? saveQuickly() : saveUnderCurrentName());
		};
		const autosaveSoon = () => {
			window.clearTimeout(timer);
			timer = window.setTimeout(autosave, AUTOSAVE_DELAY_MS);
		};

		autosaveSoon();
		// Excalidraw calls this for selection and scrolling too, so only real edits count.
		const unsubscribe = api.onChange(() => {
			if (hasUnsavedEdits()) autosaveSoon();
		});
		return () => {
			unsubscribe();
			window.clearTimeout(timer);
		};
	}, [api, enabled, hasUnsavedEdits, saveQuickly, saveUnderCurrentName]);
}
