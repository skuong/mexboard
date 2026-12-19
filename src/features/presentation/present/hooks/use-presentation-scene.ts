import { emitTo } from '@tauri-apps/api/event';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { useEffect } from 'react';
import { prepareShow } from '../../player/lib/prepare-show';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import {
	DRAW_WINDOW_LABEL,
	PresentationEvent,
	type PresentationSnapshot,
	type SceneRequest,
} from '../lib/presentation-events';

const ANSWER_TIMEOUT_MS = 5000;

/** Asks the drawing window for the drawing and draws it for the stage. */
export function usePresentationScene() {
	useEffect(() => {
		const appWindow = getCurrentWindow();
		const { setShow, setLoadError } = usePresentationSessionStore.getState();
		let answered = false;

		const listening = appWindow.listen<PresentationSnapshot>(PresentationEvent.scene, (event) => {
			if (answered) return;
			answered = true;
			prepareShow(event.payload)
				.then((show) =>
					show.slides.length > 0
						? setShow(show, event.payload)
						: setLoadError('This drawing has no slides to show.'),
				)
				.catch(() => setLoadError('The drawing could not be drawn for the presentation.'));
		});
		const request: SceneRequest = { from: appWindow.label };
		void listening.then(() => emitTo(DRAW_WINDOW_LABEL, PresentationEvent.sceneRequest, request));
		const timeout = window.setTimeout(() => {
			if (!answered)
				setLoadError(
					'The drawing window did not answer. Close this window and press Present again.',
				);
		}, ANSWER_TIMEOUT_MS);

		return () => {
			window.clearTimeout(timeout);
			void listening.then((stop) => stop());
		};
	}, []);
}
