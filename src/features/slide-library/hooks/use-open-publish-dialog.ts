import { drawingTitle } from '@/features/presentation/editor/lib/drawing-title';
import { editorExportScene } from '@/features/presentation/export/lib/editor-export-scene';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { publishFormFor } from '../lib/publish-form-for';
import { type PublishStep, usePublishDialogStore } from '../stores/publish-dialog-store';
import { useDrawingPublication } from './use-drawing-publication';

/**
 * Opens the publish dialog for the open drawing, with the slides as they are
 * now. A drawing already published starts from its deck's settings.
 */
export function useOpenPublishDialog() {
	const fileName = usePresentationEditorStore((state) => state.drawingFileName);
	const { data: publication } = useDrawingPublication(fileName);
	const openDialog = usePublishDialogStore((state) => state.openDialog);

	return (step: PublishStep = 'details') => {
		if (!fileName) return;
		const scene = editorExportScene(usePresentationEditorStore.getState());
		const form = publishFormFor(drawingTitle(fileName), publication?.deck ?? null);
		openDialog(fileName, scene, form, step);
	};
}
