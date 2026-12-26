import { isTauri } from '@tauri-apps/api/core';
import { getCurrent, onOpenUrl } from '@tauri-apps/plugin-deep-link';
import { useEffect, useEffectEvent } from 'react';
import { type DeckLinkKind, deckIdFromLink } from '../lib/deck-id-from-link';

const startUpLinksReadKey = (kind: DeckLinkKind) => `areStartUpLinksRead:${kind}`;

/** Calls `onDeckLink` with the deck id when a mexboard://<kind>/<deck id> link opens the app. */
export function useDeckLinks(kind: DeckLinkKind, onDeckLink: (deckId: string) => unknown) {
	const handleDeckLink = useEffectEvent(onDeckLink);

	useEffect(() => {
		if (!isTauri()) return;
		const handleLinks = (links?: string[] | null) => {
			const deckId = links?.map((link) => deckIdFromLink(link, kind)).find((id) => id !== null);
			if (deckId) handleDeckLink(deckId);
		};
		// The links the app was started with are the same on every reload of the window.
		if (!sessionStorage.getItem(startUpLinksReadKey(kind))) {
			sessionStorage.setItem(startUpLinksReadKey(kind), 'true');
			void getCurrent().then(handleLinks);
		}
		const stopListening = onOpenUrl(handleLinks);
		return () => void stopListening.then((stop) => stop());
	}, [kind]);
}
