import { emit } from '@tauri-apps/api/event';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { useEffect } from 'react';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import { runBeforeEndTasks } from '../lib/before-end';
import { presentationActions } from '../lib/presentation-actions';
import {
	type LaserMessage,
	PresentationEvent,
	type StateMessage,
} from '../lib/presentation-events';

/** Keeps this window in step with the other presentation windows. */
export function useSessionSync() {
	const ready = usePresentationSessionStore((state) => state.show !== null);

	useEffect(() => {
		if (!ready) return;
		const appWindow = getCurrentWindow();
		const store = usePresentationSessionStore.getState();
		const fromElsewhere = (from: string) => from !== appWindow.label;

		const listening = [
			appWindow.listen<StateMessage>(PresentationEvent.state, ({ payload }) => {
				if (fromElsewhere(payload.from)) store.setShared(payload.state);
			}),
			appWindow.listen<LaserMessage>(PresentationEvent.laser, ({ payload }) => {
				if (fromElsewhere(payload.from))
					store.setLaser({ x: payload.x, y: payload.y, glides: payload.glides, at: Date.now() });
			}),
			appWindow.listen<{ from: string }>(PresentationEvent.stateRequest, ({ payload }) => {
				if (fromElsewhere(payload.from)) presentationActions.shareState();
			}),
			appWindow.listen(PresentationEvent.end, async () => {
				await runBeforeEndTasks();
				await appWindow.destroy();
			}),
		];
		// A window opened partway through, like the presenter view, catches up.
		void Promise.all(listening).then(() =>
			emit(PresentationEvent.stateRequest, { from: appWindow.label }),
		);

		return () => {
			for (const unlisten of listening) void unlisten.then((stop) => stop());
		};
	}, [ready]);
}
