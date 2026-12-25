import { getCurrentWindow } from '@tauri-apps/api/window';
import { useCallback, useEffect, useRef, useState } from 'react';
import { type AppExit, commands } from '@/bindings';
import type { DrawingDocument } from './use-drawing-document';

/** Something that would replace or close the drawing the window shows. */
export type Departure =
	| { type: 'close' }
	| { type: 'leave-app'; exit: AppExit }
	| { type: 'open'; fileName: string | null }
	| { type: 'open-shared-deck'; deckId: string };

type LeaveGuardOptions = { drawing: DrawingDocument; savesAutomatically: boolean };

/**
 * Closes the window, quits or opens another drawing once the current one is
 * safe. It asks about unsaved work, unless the drawing has a name and drawings
 * save automatically.
 */
export function useLeaveGuard({ drawing, savesAutomatically }: LeaveGuardOptions) {
	const {
		isDirty,
		hasUnsavedEdits,
		isPreviewOutdated,
		saveUnderCurrentName,
		loadDrawing,
		loadSharedDeck,
	} = drawing;
	const pendingRef = useRef<Departure | null>(null);
	const [savePromptOpen, setSavePromptOpen] = useState(false);

	const leave = useCallback(async () => {
		const departure = pendingRef.current;
		pendingRef.current = null;
		setSavePromptOpen(false);
		if (!departure) return;
		// destroy() skips the close-requested handler, so it won't ask again.
		if (departure.type === 'close') await getCurrentWindow().destroy();
		else if (departure.type === 'leave-app') await commands.leaveApp(departure.exit);
		else if (departure.type === 'open-shared-deck') await loadSharedDeck(departure.deckId);
		else await loadDrawing(departure.fileName);
	}, [loadDrawing, loadSharedDeck]);

	const requestDeparture = useCallback(
		async (departure: Departure) => {
			pendingRef.current = departure;
			if (!isDirty() && !isPreviewOutdated()) return leave();
			const mustAsk = isDirty() && !(savesAutomatically && hasUnsavedEdits());
			if (!mustAsk && (await saveUnderCurrentName())) return leave();
			setSavePromptOpen(true);
		},
		[hasUnsavedEdits, isDirty, isPreviewOutdated, leave, savesAutomatically, saveUnderCurrentName],
	);

	/** Saves the named drawing, then goes on. */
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
				if (!isDirty() && !isPreviewOutdated()) return;
				event.preventDefault();
				void requestDeparture({ type: 'close' });
			}),
			appWindow.listen<AppExit>('app::leaving', (event) => {
				void requestDeparture({ type: 'leave-app', exit: event.payload });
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
	}, [isDirty, isPreviewOutdated, requestDeparture]);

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
