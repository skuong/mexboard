import { useEffect } from 'react';
import { useSharedDeckViewStore } from '@/features/shared-decks/stores/shared-deck-view-store';

/**
 * Ctrl+S (or Cmd+S) saves now, though named drawings also save on their own.
 * It listens before Excalidraw does, whose own Ctrl+S would save outside Mexboard.
 */
export function useSaveShortcut(save: () => void) {
	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if (!(event.ctrlKey || event.metaKey) || event.shiftKey || event.key.toLowerCase() !== 's')
				return;
			event.preventDefault();
			event.stopPropagation();
			if (!useSharedDeckViewStore.getState().openedDeck) save();
		};
		window.addEventListener('keydown', handleKeyDown, { capture: true });
		return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
	}, [save]);
}
