import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { useEffect } from 'react';
import { onDrawingChange } from '../lib/on-drawing-change';
import type { DrawingDocument } from './use-drawing-document';

const AUTOSAVE_DELAY_MS = 1200;

type AutosaveOptions = {
	api: ExcalidrawImperativeAPI | null;
	drawing: DrawingDocument;
	enabled: boolean;
};

export function useAutosave({ api, drawing, enabled }: AutosaveOptions) {
	const { hasUnsavedEdits, saveWithoutPreview, saveUnderCurrentName } = drawing;

	useEffect(() => {
		if (!api || !enabled) return;
		let timer: number | undefined;

		const autosave = () => {
			if (!hasUnsavedEdits()) return;
			void (document.hasFocus() ? saveWithoutPreview() : saveUnderCurrentName());
		};
		const autosaveSoon = () => {
			window.clearTimeout(timer);
			timer = window.setTimeout(autosave, AUTOSAVE_DELAY_MS);
		};

		autosaveSoon();
		const unsubscribe = onDrawingChange(api, () => {
			if (hasUnsavedEdits()) autosaveSoon();
		});
		return () => {
			unsubscribe();
			window.clearTimeout(timer);
		};
	}, [api, enabled, hasUnsavedEdits, saveWithoutPreview, saveUnderCurrentName]);
}
