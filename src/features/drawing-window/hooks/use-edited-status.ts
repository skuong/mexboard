import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { useEffect } from 'react';
import { useDrawingWindowStore } from '../stores/drawing-window-store';
import type { DrawingDocument } from './use-drawing-document';

/** Shows beside a named drawing's name that it changed since it was last saved. */
export function useEditedStatus(api: ExcalidrawImperativeAPI | null, drawing: DrawingDocument) {
	const { hasUnsavedEdits } = drawing;

	useEffect(
		() =>
			api?.onChange(() => {
				const { saveStatus, setSaveStatus } = useDrawingWindowStore.getState();
				if (saveStatus === 'saved' && hasUnsavedEdits()) setSaveStatus('edited');
			}),
		[api, hasUnsavedEdits],
	);
}
