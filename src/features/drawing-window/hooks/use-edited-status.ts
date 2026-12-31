import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { useEffect } from 'react';
import { onDrawingChange } from '../lib/on-drawing-change';
import { useDrawingWindowStore } from '../stores/drawing-window-store';
import type { DrawingDocument } from './use-drawing-document';

export function useEditedStatus(api: ExcalidrawImperativeAPI | null, drawing: DrawingDocument) {
	const { hasUnsavedEdits } = drawing;

	useEffect(() => {
		if (!api) return;
		return onDrawingChange(api, () => {
			const { saveStatus, setSaveStatus } = useDrawingWindowStore.getState();
			if (saveStatus === 'saved' && hasUnsavedEdits()) setSaveStatus('edited');
		});
	}, [api, hasUnsavedEdits]);
}
