import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { useCurrentSlideTracking } from './use-current-slide-tracking';
import { usePresentationHost } from './use-presentation-host';
import { useSceneSync } from './use-scene-sync';

/** Everything the drawing window needs for presentations, in one call. */
export function usePresentationEditor(api: ExcalidrawImperativeAPI | null) {
	useSceneSync(api);
	useCurrentSlideTracking();
	usePresentationHost();
}
