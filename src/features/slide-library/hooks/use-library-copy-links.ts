import { useDeckLinks } from '@/features/deck-links/hooks/use-deck-links';
import { useLibraryCopyStore } from '../stores/library-copy-store';

export function useLibraryCopyLinks() {
	useDeckLinks('library', useLibraryCopyStore.getState().requestCopy);
}
