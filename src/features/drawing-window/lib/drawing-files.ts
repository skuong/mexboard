import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { commands } from '@/bindings';
import { createThumbnail } from '@/features/drawing-files/lib/create-thumbnail';
import {
	type DrawingContent,
	serializeDrawing,
} from '@/features/drawing-files/lib/serialize-drawing';
import { useKeptColorsStore } from '@/features/kept-colors/stores/kept-colors-store';
import { runCommand } from '@/lib/run-command';
import { toDrawingFileName } from './drawing-file-name';

export const NAME_NOT_ALLOWED = 'Use a name without / \\ : * ? " < > |.';
export const NAME_TAKEN = 'A drawing with this name already exists.';

export async function newFileNameProblem(name: string): Promise<string | null> {
	const fileName = toDrawingFileName(name);
	if (!fileName) return NAME_NOT_ALLOWED;
	const exists = await commands.drawingExists(fileName);
	if (exists.status === 'error') return exists.error;
	return exists.data ? NAME_TAKEN : null;
}

export function drawingOnCanvas(api: ExcalidrawImperativeAPI): DrawingContent {
	const { keepsColors } = useKeptColorsStore.getState();
	return {
		elements: api.getSceneElementsIncludingDeleted(),
		appState: api.getAppState(),
		files: api.getFiles(),
		settings: { keepsColors },
	};
}

export async function writeDrawingWithPreview(api: ExcalidrawImperativeAPI, fileName: string) {
	const drawing = drawingOnCanvas(api);
	const content = serializeDrawing(drawing);
	const thumbnail = await createThumbnail(drawing.elements, drawing.appState, drawing.files);
	await runCommand(commands.saveDrawing(fileName, content, thumbnail));
	return drawing;
}

export async function writeDrawingWithoutPreview(api: ExcalidrawImperativeAPI, fileName: string) {
	const drawing = drawingOnCanvas(api);
	await runCommand(commands.saveDrawingContent(fileName, serializeDrawing(drawing)));
	return drawing;
}

export async function saveCopy(api: ExcalidrawImperativeAPI, name: string): Promise<string | null> {
	const problem = await newFileNameProblem(name);
	if (problem) return problem;
	try {
		await writeDrawingWithPreview(api, toDrawingFileName(name) ?? name);
		return null;
	} catch (error) {
		return errorMessage(error);
	}
}

export function errorMessage(error: unknown): string {
	return error instanceof Error ? error.message : String(error);
}

export async function renameDrawing(fileName: string, newName: string): Promise<string | null> {
	const target = toDrawingFileName(newName);
	if (!target) return NAME_NOT_ALLOWED;
	if (target === fileName) return null;
	const result = await commands.renameDrawing(fileName, newName);
	return result.status === 'error' ? result.error : null;
}
