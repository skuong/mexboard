import { getNonDeletedElements, hashElementsVersion } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { useCallback, useRef, useState } from 'react';
import { commands } from '@/bindings';
import { goToSlide } from '@/features/presentation/editor/lib/go-to-slide';
import { whenCanvasSettles } from '@/features/presentation/editor/lib/when-canvas-settles';
import { buildDeck } from '@/features/presentation/model/deck';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { applySceneDocument } from '@/features/shared-decks/lib/apply-scene-document';
import { openSharedDeckInEditor } from '@/features/shared-decks/lib/open-shared-deck-in-editor';
import { useSharedDeckViewStore } from '@/features/shared-decks/stores/shared-deck-view-store';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { errorMessage, writeDrawing } from '../lib/drawing-files';
import { type SaveStatus, useDrawingWindowStore } from '../stores/drawing-window-store';

const currentFileName = () => usePresentationEditorStore.getState().drawingFileName;
const setSaveStatus = (status: SaveStatus) =>
	useDrawingWindowStore.getState().setSaveStatus(status);

/** Loads and saves the drawing the window shows, and knows whether it has unsaved changes. */
export function useDrawingDocument(api: ExcalidrawImperativeAPI | null) {
	const savedHashRef = useRef<number | null>(null);
	const [error, setError] = useState<string | null>(null);
	const server = useSyncServer();

	const markClean = useCallback(
		(fileName: string | null, elements?: readonly ExcalidrawElement[]) => {
			const saved = elements ?? api?.getSceneElementsIncludingDeleted();
			usePresentationEditorStore.getState().setDrawingFileName(fileName);
			savedHashRef.current = saved ? hashElementsVersion(saved) : null;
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

	/** Saves under the given file name without asking, as an agent job or autosave does. */
	const saveAs = useCallback(
		async (fileName: string) => {
			if (!api) return false;
			setSaveStatus('saving');
			try {
				markClean(fileName, await writeDrawing(api, fileName));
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

	const saveUnderCurrentName = useCallback(async () => {
		const fileName = currentFileName();
		return fileName ? saveAs(fileName) : false;
	}, [saveAs]);

	const loadDrawing = useCallback(
		async (fileName: string | null) => {
			if (!api) return;
			setError(null);
			useSharedDeckViewStore.getState().setOpenedDeck(null);
			try {
				if (fileName) {
					const result = await commands.readDrawing(fileName);
					if (result.status === 'error') throw new Error(result.error);
					applySceneDocument(api, result.data);
				} else {
					api.resetScene();
				}
				api.history.clear();
				markClean(fileName);
				useDrawingWindowStore.getState().setStartCardOpen(fileName === null);
				// A deck opens on its first slide.
				const [firstSlide] = buildDeck(api.getSceneElements());
				if (firstSlide) whenCanvasSettles(api, () => goToSlide(api, firstSlide.frameId));
			} catch (loadError) {
				setError(errorMessage(loadError));
			}
		},
		[api, markClean],
	);

	const loadSharedDeck = useCallback(
		async (deckId: string) => {
			if (!api) return;
			setError(null);
			useDrawingWindowStore.getState().setStartCardOpen(false);
			try {
				await openSharedDeckInEditor(api, server, deckId);
				markClean(null);
			} catch (loadError) {
				setError(errorMessage(loadError));
			}
		},
		[api, markClean, server],
	);

	return { error, setError, isDirty, saveAs, saveUnderCurrentName, loadDrawing, loadSharedDeck };
}

export type DrawingDocument = ReturnType<typeof useDrawingDocument>;
