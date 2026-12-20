import { usePublishedPanelStore } from '../stores/published-panel-store';
import { useDrawingPublication } from './use-drawing-publication';

/** The published panel's drawing and its deck, for the panel's parts to read. */
export function usePanelPublication() {
	const fileName = usePublishedPanelStore((state) => state.fileName);
	const { data: publication } = useDrawingPublication(fileName);
	return {
		fileName,
		deck: publication?.deck ?? null,
		hasUnpublishedChanges: publication?.hasUnpublishedChanges ?? false,
	};
}
