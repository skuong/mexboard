import { getNonDeletedElements, hashElementsVersion } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { useCallback, useRef, useState } from 'react';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { useSharedDeckViewStore } from '@/features/shared-decks/stores/shared-deck-view-store';
import { errorMessage, writeDrawing, writeDrawingContent } from '../lib/drawing-files';
import { type SaveStatus, useDrawingWindowStore } from '../stores/drawing-window-store';

const currentFileName = () => usePresentationEditorStore.getState().drawingFileName;
const setSaveStatus = (status: SaveStatus) =>
	useDrawingWindowStore.getState().setSaveStatus(status);

/** Saves the drawing the window shows, and knows what still has to be saved. */
export function useDrawingSaving(api: ExcalidrawImperativeAPI | null) {
	const savedHashRef = useRef<number | null>(null);
	const previewOutdatedRef = useRef(false);
	const [error, setError] = useState<string | null>(null);

	/** Counts what is on the canvas, or the given elements, as saved under this name. */
	const markClean = useCallback(
		(fileName: string | null, elements?: readonly ExcalidrawElement[]) => {
			const saved = elements ?? api?.getSceneElementsIncludingDeleted();
			usePresentationEditorStore.getState().setDrawingFileName(fileName);
			savedHashRef.current = saved ? hashElementsVersion(saved) : null;
			previewOutdatedRef.current = false;
			setSaveStatus(fileName ? 'saved' : 'unnamed');
		},
		[api],
	);

	const isDirty = useCallback(() => {
		// A deck someone shared is read-only, so there is nothing to save.
		if (!api || useSharedDeckViewStore.getState().openedDeck) return false;
		const elements = api.getSceneElementsIncludingDeleted();
		if (currentFileName() === null) return getNonDeletedElements(elements).length > 0;
		return hashElementsVersion(elements) !== savedHashRef.current;
	}, [api]);

	/** Whether a drawing that has a name changed since it was saved. */
	const hasUnsavedEdits = useCallback(() => currentFileName() !== null && isDirty(), [isDirty]);

	/** Whether the saved drawing still shows an older preview, as saveQuickly leaves it. */
	const isPreviewOutdated = useCallback(
		() => currentFileName() !== null && previewOutdatedRef.current,
		[],
	);

	const save = useCallback(
		async (fileName: string | null, { withPreview }: { withPreview: boolean }) => {
			if (!api || !fileName) return false;
			setSaveStatus('saving');
			try {
				const write = withPreview ? writeDrawing : writeDrawingContent;
				markClean(fileName, await write(api, fileName));
				previewOutdatedRef.current = !withPreview;
				if (isDirty()) setSaveStatus('edited');
				setError(null);
				return true;
			} catch (saveError) {
				setSaveStatus('failed');
				setError(errorMessage(saveError));
				return false;
			}
		},
		[api, isDirty, markClean],
	);

	/** Saves under the given file name without asking, as naming a drawing or an agent job does. */
	const saveAs = useCallback((fileName: string) => save(fileName, { withPreview: true }), [save]);

	const saveUnderCurrentName = useCallback(
		() => save(currentFileName(), { withPreview: true }),
		[save],
	);

	/** Saves without holding up the pen: the preview waits until the window is left. */
	const saveQuickly = useCallback(() => save(currentFileName(), { withPreview: false }), [save]);

	return {
		error,
		setError,
		markClean,
		isDirty,
		hasUnsavedEdits,
		isPreviewOutdated,
		saveAs,
		saveUnderCurrentName,
		saveQuickly,
	};
}
