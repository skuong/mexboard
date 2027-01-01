import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { usePublishedPanelStore } from '../stores/published-panel-store';
import { useDrawingPublication } from './use-drawing-publication';
import { useOpenPublishDialog } from './use-open-publish-dialog';

export function useOpenPublishing() {
	const fileName = usePresentationEditorStore((state) => state.drawingFileName);
	const { data: publication, isPending } = useDrawingPublication(fileName);
	const openPanel = usePublishedPanelStore((state) => state.openPanel);
	const openPublishDialog = useOpenPublishDialog();

	const openPublishing = () => {
		if (!fileName) return;
		if (publication) openPanel(fileName);
		else openPublishDialog();
	};
	return {
		openPublishing,
		isPublished: Boolean(publication),
		isChecking: fileName !== null && isPending,
	};
}
