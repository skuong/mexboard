import { useDeckLinks } from '@/features/deck-links/hooks/use-deck-links';
import { useLibraryCopyStore } from '../stores/library-copy-store';

/**
 * Listens for "Copy into Mexboard" links from deck pages. A link only asks:
 * any page can open one, so nothing is saved until the person says yes.
 */
export function useLibraryCopyLinks() {
	useDeckLinks('library', useLibraryCopyStore.getState().requestCopy);
}
