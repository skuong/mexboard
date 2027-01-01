import { expect } from 'vitest';
import { addSlide } from '@/features/presentation/editor/lib/add-slide';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { openNewDrawing, slideCount, WIDE_WINDOW } from './draw-window';

export async function openDrawingWithSlide() {
	await openNewDrawing(WIDE_WINDOW);
	const { api, slides } = usePresentationEditorStore.getState();
	if (!api) throw new Error('The canvas is not ready');
	addSlide(api, slides);
	await expect.poll(slideCount).toBe(1);
}
