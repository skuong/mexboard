import { getCurrentWindow } from '@tauri-apps/api/window';
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import type { DrawingDocument } from './use-drawing-document';

/** Something that would replace or close the drawing the window shows. */
export type Departure =
	| { type: 'close' }
	| { type: 'open'; fileName: string | null }
	| { type: 'open-shared-deck'; deckId: string };

/**
 * Closes the window or opens another drawing once the current one is safe:
 * a named drawing saves itself first, and an unnamed one with drawing on it
 * asks whether to save.
 */
export function useLeaveGuard(drawing: DrawingDocument) {
	const { isDirty, saveUnderCurrentName, loadDrawing, loadSharedDeck } = drawing;
	const pendingRef = useRef<Departure | null>(null);
	const [savePromptOpen, setSavePromptOpen] = useState(false);

	const leave = useCallback(async () => {
		const departure = pendingRef.current;
		pendingRef.current = null;
		setSavePromptOpen(false);
		if (!departure) return;
		// destroy() skips the close-requested handler, so it won't ask again.
		if (departure.type === 'close') await getCurrentWindow().destroy();
		else if (departure.type === 'open-shared-deck') await loadSharedDeck(departure.deckId);
		else await loadDrawing(departure.fileName);
	}, [loadDrawing, loadSharedDeck]);

	const requestDeparture = useCallback(
		async (departure: Departure) => {
			pendingRef.current = departure;
			if (!isDirty()) return leave();
			const named = usePresentationEditorStore.getState().drawingFileName !== null;
			if (named && (await saveUnderCurrentName())) return leave();
			setSavePromptOpen(true);
		},
		[isDirty, leave, saveUnderCurrentName],
	);

	/** Saves the named drawing again after a failed save, then goes on. */
	const saveAndLeave = useCallback(async () => {
		if (await saveUnderCurrentName()) await leave();
	}, [leave, saveUnderCurrentName]);

	const stay = useCallback(() => {
		pendingRef.current = null;
		setSavePromptOpen(false);
	}, []);

	useEffect(() => {
		const appWindow = getCurrentWindow();
		const subscriptions = [
			appWindow.onCloseRequested((event) => {
				if (!isDirty()) return;
				event.preventDefault();
				void requestDeparture({ type: 'close' });
			}),
			appWindow.listen<string | null>('drawing::open', (event) => {
				void requestDeparture({ type: 'open', fileName: event.payload });
			}),
			appWindow.listen<string>('drawing::open-shared-deck', (event) => {
				void requestDeparture({ type: 'open-shared-deck', deckId: event.payload });
			}),
		];
		return () => {
			for (const subscription of subscriptions) void subscription.then((unlisten) => unlisten());
		};
	}, [isDirty, requestDeparture]);

	return {
		savePromptOpen,
		/** Whether a close or an open is waiting on the save prompt. */
		hasPendingDeparture: () => pendingRef.current !== null,
		requestDeparture,
		leave,
		saveAndLeave,
		stay,
		showSavePrompt: () => setSavePromptOpen(true),
		hideSavePrompt: () => setSavePromptOpen(false),
	};
}

export type LeaveGuard = ReturnType<typeof useLeaveGuard>;
