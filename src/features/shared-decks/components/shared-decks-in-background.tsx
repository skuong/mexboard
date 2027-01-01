import { useQuery } from '@tanstack/react-query';
import { useSyncConnectionStore } from '@/features/sync/stores/sync-connection-store';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { useSyncEncryptionStore } from '@/features/sync-encryption/stores/sync-encryption-store';
import { RECEIVED_DECKS_QUERY_KEY, receivedDecksQuery } from '../hooks/use-received-decks';
import { useSharedDecksChanges } from '../hooks/use-shared-decks-changes';

export function SharedDecksInBackground() {
	const isConnected = useSyncConnectionStore((state) => state.isConnected);
	const holdsKey = useSyncEncryptionStore((state) => state.status.state === 'on');
	return isConnected && holdsKey ? <SharedDecksReader /> : null;
}

function SharedDecksReader() {
	useQuery({ ...receivedDecksQuery(useSyncServer()), refetchOnWindowFocus: false });
	useSharedDecksChanges(RECEIVED_DECKS_QUERY_KEY);
	return null;
}
