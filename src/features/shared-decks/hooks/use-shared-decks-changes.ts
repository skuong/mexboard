import { type QueryKey, useQueryClient } from '@tanstack/react-query';
import { listen } from '@tauri-apps/api/event';
import { useEffect, useEffectEvent } from 'react';

/** Reads the query again when the server says that shared decks changed. */
export function useSharedDecksChanges(queryKey: QueryKey) {
	const queryClient = useQueryClient();
	const refresh = useEffectEvent(() => queryClient.invalidateQueries({ queryKey }));

	useEffect(() => {
		const stopListening = listen('shared-decks::changed', () => void refresh());
		return () => void stopListening.then((stop) => stop());
	}, []);
}
