import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { useWindowEvent } from '@/hooks/use-window-event';
import { useDrawingWindowStore } from '../stores/drawing-window-store';

export function useFileEvents(onDeleted: () => void) {
	useWindowEvent<{ from: string; to: string }>('drawing::renamed', ({ from, to }) => {
		const { drawingFileName, setDrawingFileName } = usePresentationEditorStore.getState();
		if (drawingFileName === from) setDrawingFileName(to);
	});

	useWindowEvent<string>('drawing::deleted', (deletedFileName) => {
		const { drawingFileName, setDrawingFileName } = usePresentationEditorStore.getState();
		if (drawingFileName !== deletedFileName) return;
		setDrawingFileName(null);
		useDrawingWindowStore.getState().setSaveStatus('unnamed');
		onDeleted();
	});
}
