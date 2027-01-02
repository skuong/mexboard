import { useQuery } from '@tanstack/react-query';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { RECEIVED_DECKS_QUERY_KEY, receivedDecksQuery } from '../hooks/use-received-decks';
import { useSharedDecksChanges } from '../hooks/use-shared-decks-changes';

export function SharedDecksReader() {
	useQuery({ ...receivedDecksQuery(useSyncServer()), refetchOnWindowFocus: false });
	useSharedDecksChanges(RECEIVED_DECKS_QUERY_KEY);
	return null;
}
