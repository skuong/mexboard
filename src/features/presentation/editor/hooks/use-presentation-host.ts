import { emitTo } from '@tauri-apps/api/event';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { useEffect } from 'react';
import {
	PresentationEvent,
	type PresentationSnapshot,
	type SceneRequest,
} from '../../present/lib/presentation-events';

let latestSnapshot: PresentationSnapshot | null = null;

/** Keeps the drawing that the presentation windows ask for when they open. */
export function setPresentationSnapshot(snapshot: PresentationSnapshot) {
	latestSnapshot = snapshot;
}

/** In the drawing window: answers presentation windows and takes focus back when they end. */
export function usePresentationHost() {
	useEffect(() => {
		const appWindow = getCurrentWindow();
		const listening = [
			appWindow.listen<SceneRequest>(PresentationEvent.sceneRequest, (event) => {
				if (latestSnapshot)
					void emitTo(event.payload.from, PresentationEvent.scene, latestSnapshot);
			}),
			appWindow.listen(PresentationEvent.end, () => {
				void appWindow.setFocus();
			}),
		];
		return () => {
			for (const unlisten of listening) void unlisten.then((stop) => stop());
		};
	}, []);
}
