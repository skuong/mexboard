import { CaptureUpdateAction } from '@excalidraw/excalidraw';
import type { DrawingSave } from '@/bindings';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { useOpenDrawingStore } from '../../stores/open-drawing-store';
import { DrawingJobFailure } from '../job-failure';
import type { DrawingScene } from './drawing-scene';

/**
 * The drawing on the Draw window's canvas. A change shows at once and can be
 * undone. It is saved only when the person had nothing unsaved, so their own
 * work is never saved without them.
 */
export function openLiveScene(fileName: string): DrawingScene {
	const api = usePresentationEditorStore.getState().api;
	const session = useOpenDrawingStore.getState().session;
	if (!api || session?.fileName !== fileName) {
		throw new DrawingJobFailure('internal', `The Draw window no longer shows "${fileName}".`);
	}
	return {
		fileName,
		exists: true,
		openInWindow: true,
		currentSaveState: session.hasUnsavedChanges() ? 'unsavedInOpenWindow' : 'saved',
		elements: api.getSceneElementsIncludingDeleted(),
		files: api.getFiles(),
		appState: api.getAppState(),
		write: async (elements, newFiles): Promise<DrawingSave> => {
			const hadUnsavedChanges = session.hasUnsavedChanges();
			if (newFiles) api.addFiles(Object.values(newFiles));
			api.updateScene({ elements, captureUpdate: CaptureUpdateAction.IMMEDIATELY });
			if (hadUnsavedChanges) return 'unsavedInOpenWindow';
			if (!(await session.save())) {
				throw new DrawingJobFailure('internal', 'The change is on screen, but saving it failed.');
			}
			return 'saved';
		},
	};
}
