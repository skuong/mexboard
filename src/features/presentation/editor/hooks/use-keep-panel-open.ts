import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { useEffect } from 'react';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { PRESENTATION_SIDEBAR_NAME } from '../lib/sidebar-name';

/** Pressing these still closes the panel: its close button, its toggle and the Library button. */
const CLOSES_THE_PANEL = '.sidebar, .sidebar-trigger';

/**
 * Excalidraw closes a sidebar it can't dock on any press outside it, so on a
 * narrow window the slides and animations panel shut while you drew. This
 * opens it again after such a press, so it stays open until you close it.
 */
export function useKeepPanelOpen(api: ExcalidrawImperativeAPI | null) {
	useEffect(() => {
		if (!api) return;
		let pressedOutsidePanel = false;
		const notePress = (event: PointerEvent) => {
			const target = event.target instanceof Element ? event.target : null;
			pressedOutsidePanel = target !== null && target.closest(CLOSES_THE_PANEL) === null;
		};
		const noteKey = () => {
			pressedOutsidePanel = false;
		};
		document.addEventListener('pointerdown', notePress, true);
		document.addEventListener('keydown', noteKey, true);
		const stopWatching = usePresentationEditorStore.subscribe((state, previous) => {
			const closedJustNow = previous.sidebarOpen && !state.sidebarOpen;
			const noOtherSidebar = api.getAppState().openSidebar === null;
			if (closedJustNow && pressedOutsidePanel && noOtherSidebar) {
				api.toggleSidebar({ name: PRESENTATION_SIDEBAR_NAME, force: true });
			}
		});
		return () => {
			document.removeEventListener('pointerdown', notePress, true);
			document.removeEventListener('keydown', noteKey, true);
			stopWatching();
		};
	}, [api]);
}
