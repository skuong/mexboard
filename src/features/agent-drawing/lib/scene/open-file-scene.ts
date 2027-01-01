import { restore } from '@excalidraw/excalidraw';
import type { BinaryFiles } from '@excalidraw/excalidraw/types';
import { commands } from '@/bindings';
import { createThumbnail } from '@/features/drawing-files/lib/create-thumbnail';
import {
	type DrawingContent,
	serializeDrawing,
} from '@/features/drawing-files/lib/serialize-drawing';
import { addSavedFonts } from '@/features/installed-fonts/lib/saved-fonts';
import { drawingSettingsOf } from '@/features/kept-colors/lib/drawing-settings';
import { DrawingJobFailure, drawingNotFound } from '../job-failure';
import type { DrawingScene, NewDrawingLook } from './drawing-scene';

export async function openFileScene(
	fileName: string,
	{ createIfMissing }: { createIfMissing: boolean },
): Promise<DrawingScene> {
	const exists = await commands.drawingExists(fileName);
	if (exists.status === 'error') throw new DrawingJobFailure('internal', exists.error);
	if (!exists.data && !createIfMissing) throw drawingNotFound(fileName);

	const content = exists.data ? await readScene(fileName) : sceneOf(null);
	await addSavedFonts(content.elements);
	const scene: DrawingScene = {
		fileName,
		exists: exists.data,
		openInWindow: false,
		currentSaveState: 'saved',
		elements: content.elements,
		files: content.files,
		appState: content.appState,
		write: async (elements, newFiles, lookIfNew) => {
			const files: BinaryFiles = { ...scene.files, ...newFiles };
			const look = !scene.exists && lookIfNew ? inLook(content, lookIfNew) : content;
			await saveScene(fileName, { ...look, elements, files });
			return 'saved';
		},
	};
	return scene;
}

function inLook(
	content: DrawingContent,
	{ backgroundColor, keepsColors }: NewDrawingLook,
): DrawingContent {
	const appState = { ...content.appState, viewBackgroundColor: backgroundColor };
	return { ...content, appState, settings: { keepsColors } };
}

async function readScene(fileName: string) {
	const result = await commands.readDrawing(fileName);
	if (result.status === 'error') throw new DrawingJobFailure('internal', result.error);
	try {
		return sceneOf(JSON.parse(result.data));
	} catch {
		throw new DrawingJobFailure('internal', `"${fileName}" isn't a drawing Mexboard can read.`);
	}
}

function sceneOf(drawingFile: Parameters<typeof restore>[0]) {
	return { ...restore(drawingFile, null, null), settings: drawingSettingsOf(drawingFile) };
}

async function saveScene(fileName: string, drawing: DrawingContent) {
	const { elements, appState, files } = drawing;
	const thumbnail = await createThumbnail(elements, appState, files);
	const result = await commands.saveDrawing(fileName, serializeDrawing(drawing), thumbnail);
	if (result.status === 'error') throw new DrawingJobFailure('internal', result.error);
}
