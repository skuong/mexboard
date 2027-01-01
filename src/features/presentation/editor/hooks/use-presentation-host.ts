import { emitTo } from '@tauri-apps/api/event';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { useWindowEvent } from '@/hooks/use-window-event';
import {
	PresentationEvent,
	type PresentationSnapshot,
	type SceneRequest,
} from '../../present/lib/presentation-events';

let latestSnapshot: PresentationSnapshot | null = null;

export function setPresentationSnapshot(snapshot: PresentationSnapshot) {
	latestSnapshot = snapshot;
}

export function usePresentationHost() {
	useWindowEvent<SceneRequest>(PresentationEvent.sceneRequest, ({ from }) => {
		if (latestSnapshot) void emitTo(from, PresentationEvent.scene, latestSnapshot);
	});
	useWindowEvent(PresentationEvent.end, () => {
		void getCurrentWindow().setFocus();
	});
}
