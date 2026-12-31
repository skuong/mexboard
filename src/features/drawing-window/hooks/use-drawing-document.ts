import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { useCallback } from 'react';
import { commands } from '@/bindings';
import { useKeptColorsStore } from '@/features/kept-colors/stores/kept-colors-store';
import { goToSlide } from '@/features/presentation/editor/lib/go-to-slide';
import { whenCanvasSettles } from '@/features/presentation/editor/lib/when-canvas-settles';
import { buildDeck } from '@/features/presentation/model/deck';
import { applySceneDocument } from '@/features/shared-decks/lib/apply-scene-document';
import { openSharedDeckInEditor } from '@/features/shared-decks/lib/open-shared-deck-in-editor';
import { useSharedDeckViewStore } from '@/features/shared-decks/stores/shared-deck-view-store';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { runCommand } from '@/lib/run-command';
import { errorMessage } from '../lib/drawing-files';
import { useDrawingWindowStore } from '../stores/drawing-window-store';
import { useDrawingSaving } from './use-drawing-saving';

export function useDrawingDocument(api: ExcalidrawImperativeAPI | null) {
	const { markClean, ...saving } = useDrawingSaving(api);
	const { setError } = saving;
	const server = useSyncServer();

	const loadDrawing = useCallback(
		async (fileName: string | null) => {
			if (!api) return;
			setError(null);
			useSharedDeckViewStore.getState().setOpenedDeck(null);
			try {
				if (fileName) {
					await applySceneDocument(api, await runCommand(commands.readDrawing(fileName)));
				} else {
					api.resetScene();
					useKeptColorsStore.getState().setKeepsColors(false);
				}
				api.history.clear();
				markClean(fileName);
				useDrawingWindowStore.getState().setStartCardOpen(fileName === null);
				const [firstSlide] = buildDeck(api.getSceneElements());
				if (firstSlide) whenCanvasSettles(api, () => goToSlide(api, firstSlide.frameId));
			} catch (loadError) {
				setError(errorMessage(loadError));
			}
		},
		[api, markClean, setError],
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
		[api, markClean, server, setError],
	);

	return { ...saving, loadDrawing, loadSharedDeck };
}

export type DrawingDocument = ReturnType<typeof useDrawingDocument>;
