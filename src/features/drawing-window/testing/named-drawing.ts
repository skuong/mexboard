import { expect, vi } from 'vitest';
import { drawStrokes, openNewDrawing, WIDE_WINDOW } from '@/test/browser/draw-window';
import { saveDrawingsAutomaticallySetting } from '../settings/save-drawings-automatically-setting';
import { useDrawingWindowStore } from '../stores/drawing-window-store';

export const FILE_NAME = 'Notes.excalidraw';
export const saveStatus = () => useDrawingWindowStore.getState().saveStatus;

type NamedDrawingOptions = { savesAutomatically: boolean };

/** Opens a drawing saved as Notes while empty, then draws two strokes, with the window in use. */
export async function drawOnNamedDrawing({ savesAutomatically }: NamedDrawingOptions) {
	vi.spyOn(document, 'hasFocus').mockReturnValue(true);
	const { savedDrawings, previews, calls } = await openNewDrawing(WIDE_WINDOW, {
		[saveDrawingsAutomaticallySetting.fileKey]: savesAutomatically,
	});
	await expect.poll(() => useDrawingWindowStore.getState().actions).not.toBeNull();
	await useDrawingWindowStore.getState().actions?.nameDrawing('Notes');
	drawStrokes();
	await expect.poll(saveStatus).toBe('edited');
	return {
		calls,
		savedDrawings,
		savedStrokes: (): number => JSON.parse(savedDrawings.get(FILE_NAME) ?? '{}').elements?.length,
		preview: () => previews.get(FILE_NAME),
	};
}
