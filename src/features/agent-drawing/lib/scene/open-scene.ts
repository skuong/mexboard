import { getCurrentWindow } from '@tauri-apps/api/window';
import type { DrawingScene } from './drawing-scene';
import { openFileScene } from './open-file-scene';
import { openLiveScene } from './open-live-scene';

export function openScene(
	fileName: string,
	options = { createIfMissing: false },
): Promise<DrawingScene> {
	if (getCurrentWindow().label === 'draw') return Promise.resolve(openLiveScene(fileName));
	return openFileScene(fileName, options);
}
