import { restore, serializeAsJSON } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles } from '@excalidraw/excalidraw/types';
import { commands } from '@/bindings';
import { createThumbnail } from '@/features/drawing-files/lib/create-thumbnail';
import { addSavedFonts, withFontNames } from '@/features/installed-fonts/lib/saved-fonts';
import { DrawingJobFailure, drawingNotFound } from '../job-failure';
import type { DrawingScene } from './drawing-scene';

/**
 * The drawing as its file holds it, for when the Draw window doesn't show it.
 * Writing saves the file the way the Draw window does, preview included.
 */
export async function openFileScene(
	fileName: string,
	{ createIfMissing }: { createIfMissing: boolean },
): Promise<DrawingScene> {
	const exists = await commands.drawingExists(fileName);
	if (exists.status === 'error') throw new DrawingJobFailure('internal', exists.error);
	if (!exists.data && !createIfMissing) throw drawingNotFound(fileName);

	const content = exists.data ? await readScene(fileName) : restore(null, null, null);
	await addSavedFonts(content.elements);
	const scene: DrawingScene = {
		fileName,
		exists: exists.data,
		openInWindow: false,
		currentSaveState: 'saved',
		elements: content.elements,
		files: content.files,
		appState: content.appState,
		write: async (elements, newFiles) => {
			const files: BinaryFiles = { ...scene.files, ...newFiles };
			await saveScene(fileName, elements, scene.appState, files);
			return 'saved';
		},
	};
	return scene;
}

async function readScene(fileName: string) {
	const result = await commands.readDrawing(fileName);
	if (result.status === 'error') throw new DrawingJobFailure('internal', result.error);
	try {
		return restore(JSON.parse(result.data), null, null);
	} catch {
		throw new DrawingJobFailure('internal', `"${fileName}" isn't a drawing Mexboard can read.`);
	}
}

async function saveScene(
	fileName: string,
	elements: readonly ExcalidrawElement[],
	appState: DrawingScene['appState'],
	files: BinaryFiles,
) {
	const content = serializeAsJSON(withFontNames(elements), appState, files, 'local');
	const thumbnail = await createThumbnail(elements, appState, files);
	const result = await commands.saveDrawing(fileName, content, thumbnail);
	if (result.status === 'error') throw new DrawingJobFailure('internal', result.error);
}
