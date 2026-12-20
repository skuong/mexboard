import { isTauri } from '@tauri-apps/api/core';
import { getCurrent, onOpenUrl } from '@tauri-apps/plugin-deep-link';
import { useEffect } from 'react';
import { deckIdFromLibraryLink } from '../lib/library-copy-link';
import { useLibraryCopyStore } from '../stores/library-copy-store';

const START_UP_LINKS_READ_KEY = 'areLibraryStartUpLinksRead';

/**
 * Listens for "Copy into Mexboard" links from deck pages. A link only asks:
 * any page can open one, so nothing is saved until the person says yes.
 */
export function useLibraryCopyLinks() {
	useEffect(() => {
		if (!isTauri()) return;
		const handleLinks = (links?: string[] | null) => {
			const deckId = links?.map(deckIdFromLibraryLink).find((id) => id !== null);
			if (deckId) useLibraryCopyStore.getState().requestCopy(deckId);
		};
		// The links the app was started with are the same on every reload of the window.
		if (!sessionStorage.getItem(START_UP_LINKS_READ_KEY)) {
			sessionStorage.setItem(START_UP_LINKS_READ_KEY, 'true');
			void getCurrent().then(handleLinks);
		}
		const stopListening = onOpenUrl(handleLinks);
		return () => void stopListening.then((stop) => stop());
	}, []);
}
