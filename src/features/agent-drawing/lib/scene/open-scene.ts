import { getCurrentWindow } from '@tauri-apps/api/window';
import type { DrawingScene } from './drawing-scene';
import { openFileScene } from './open-file-scene';
import { openLiveScene } from './open-live-scene';

/** The app sends a job to the Draw window only when it shows that drawing. */
export function openScene(
	fileName: string,
	options = { createIfMissing: false },
): Promise<DrawingScene> {
	if (getCurrentWindow().label === 'draw') return Promise.resolve(openLiveScene(fileName));
	return openFileScene(fileName, options);
}
