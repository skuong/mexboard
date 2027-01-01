import { getCurrentWindow } from '@tauri-apps/api/window';
import { useCallback, useEffect, useRef, useState } from 'react';
import { type AppExit, commands } from '@/bindings';
import { useWindowEvent } from '@/hooks/use-window-event';
import type { DrawingDocument } from './use-drawing-document';

export type Departure =
	| { type: 'close' }
	| { type: 'leave-app'; exit: AppExit }
	| { type: 'open'; fileName: string | null }
	| { type: 'open-shared-deck'; deckId: string };

type LeaveGuardOptions = { drawing: DrawingDocument; savesAutomatically: boolean };

const closeWithoutAskingAgain = () => getCurrentWindow().destroy();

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
		if (departure.type === 'close') await closeWithoutAskingAgain();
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

	const saveAndLeave = useCallback(async () => {
		if (await saveUnderCurrentName()) await leave();
	}, [leave, saveUnderCurrentName]);

	const stay = useCallback(() => {
		pendingRef.current = null;
		setSavePromptOpen(false);
	}, []);

	useEffect(() => {
		const listening = getCurrentWindow().onCloseRequested((event) => {
			if (!isDirty() && !isPreviewOutdated()) return;
			event.preventDefault();
			void requestDeparture({ type: 'close' });
		});
		return () => {
			void listening.then((stopListening) => stopListening());
		};
	}, [isDirty, isPreviewOutdated, requestDeparture]);

	useWindowEvent<AppExit>('app::leaving', (exit) => {
		void requestDeparture({ type: 'leave-app', exit });
	});
	useWindowEvent<string | null>('drawing::open', (fileName) => {
		void requestDeparture({ type: 'open', fileName });
	});
	useWindowEvent<string>('drawing::open-shared-deck', (deckId) => {
		void requestDeparture({ type: 'open-shared-deck', deckId });
	});

	return {
		savePromptOpen,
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
