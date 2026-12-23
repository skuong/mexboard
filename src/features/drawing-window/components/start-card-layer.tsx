import { getNonDeletedElements } from '@excalidraw/excalidraw';
import { AnimatePresence } from 'motion/react';
import { useEffect } from 'react';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { useSharedDeckViewStore } from '@/features/shared-decks/stores/shared-deck-view-store';
import { useDrawingWindowStore } from '../stores/drawing-window-store';
import { StartCard } from './start-card';

/** Shows the start card over an empty new drawing, and hides it once anything is drawn. */
export function StartCardLayer() {
	const api = usePresentationEditorStore((state) => state.api);
	const open = useDrawingWindowStore((state) => state.startCardOpen);
	const viewingSharedDeck = useSharedDeckViewStore((state) => state.openedDeck !== null);

	useEffect(() => {
		if (!api || !open) return;
		return api.onChange((elements) => {
			if (getNonDeletedElements(elements).length > 0)
				useDrawingWindowStore.getState().setStartCardOpen(false);
		});
	}, [api, open]);

	return (
		<div className="pointer-events-none fixed inset-0 z-40 grid place-items-center">
			<AnimatePresence>{open && !viewingSharedDeck && <StartCard />}</AnimatePresence>
		</div>
	);
}
