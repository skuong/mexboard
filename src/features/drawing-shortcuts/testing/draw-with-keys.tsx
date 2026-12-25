import { page, userEvent } from 'vitest/browser';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { openNewDrawing, pressableCanvas, WIDE_WINDOW } from '@/test/browser/draw-window';
import type { KeyChanges, Preset } from '../keys/drawing-keys';
import { type DrawingKeysSetting, drawingKeysSetting } from '../settings/drawing-keys-setting';

type OpenOptions = { preset: Preset; changes?: KeyChanges } & Partial<
	Pick<DrawingKeysSetting, 'showsKeyMap' | 'borrowsHeldTools'>
>;

/** Opens a new drawing with these keys saved, and clicks the canvas as someone about to draw. */
export async function openWithKeys({ preset, changes = {}, ...options }: OpenOptions) {
	const { defaultValue, fileKey } = drawingKeysSetting;
	const saved: DrawingKeysSetting = {
		...defaultValue,
		...options,
		preset,
		changes: { ...defaultValue.changes, [preset]: changes },
	};
	const opened = await openNewDrawing(WIDE_WINDOW, { [fileKey]: saved });
	await userEvent.click(page.elementLocator(pressableCanvas()), { position: { x: 700, y: 400 } });
	return opened;
}

export const canvasState = () => {
	const { api } = usePresentationEditorStore.getState();
	if (!api) throw new Error('The canvas is not ready');
	return api.getAppState();
};
export const activeTool = () => canvasState().activeTool.type;
export const elementCount = () =>
	usePresentationEditorStore.getState().api?.getSceneElements().length;

/** Draws one stroke on the canvas with the mouse, near its middle. */
export async function drawStroke() {
	const canvas = page.elementLocator(pressableCanvas());
	await userEvent.dragAndDrop(canvas, canvas, {
		sourcePosition: { x: 700, y: 400 },
		targetPosition: { x: 820, y: 470 },
		steps: 5,
	});
}
