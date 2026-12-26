import { emitTo } from '@tauri-apps/api/event';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { useWindowEvent } from '@/hooks/use-window-event';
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
	useWindowEvent<SceneRequest>(PresentationEvent.sceneRequest, ({ from }) => {
		if (latestSnapshot) void emitTo(from, PresentationEvent.scene, latestSnapshot);
	});
	useWindowEvent(PresentationEvent.end, () => {
		void getCurrentWindow().setFocus();
	});
}
