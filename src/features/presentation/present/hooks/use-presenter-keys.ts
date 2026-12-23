import { useEffect } from 'react';
import { presentationActions } from '../lib/presentation-actions';
import { type PresenterTool, usePresenterToolStore } from '../stores/presenter-tool-store';

/** Keys only the presenter's window has: D for the pen, Z for zoom, E to clear the ink and G for all slides. */
export function usePresenterKeys(showAllSlides: () => void) {
	useEffect(() => {
		const toggleTool = (tool: PresenterTool) => {
			const { tool: current, setTool } = usePresenterToolStore.getState();
			setTool(current === tool ? null : tool);
			presentationActions.setLaserOn(false);
		};
		const actions: Record<string, () => void> = {
			d: () => toggleTool('pen'),
			z: () => toggleTool('zoom'),
			e: () => presentationActions.setInk([]),
			g: showAllSlides,
		};
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.metaKey || event.ctrlKey || event.altKey) return;
			if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement)
				return;
			const action = actions[event.key.toLowerCase()];
			if (!action) return;
			event.preventDefault();
			action();
		};
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [showAllSlides]);
}
