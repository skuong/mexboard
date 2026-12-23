import type { DragDropEventHandlers } from '@dnd-kit/react';
import { isSortable } from '@dnd-kit/react/sortable';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { saveSlideOrder } from '../lib/slide-edits';

/** Saves the deck order once a slide is dropped in the rail or the grid. */
export const saveDroppedSlideOrder: NonNullable<DragDropEventHandlers['onDragEnd']> = (event) => {
	const { source } = event.operation;
	if (event.canceled || !isSortable(source) || source.initialIndex === source.index) return;
	const { api, slides } = usePresentationEditorStore.getState();
	if (!api) return;
	const frameIds = slides.map((slide) => slide.frameId);
	const [moved] = frameIds.splice(source.initialIndex, 1);
	frameIds.splice(source.index, 0, moved);
	saveSlideOrder(api, frameIds);
};
