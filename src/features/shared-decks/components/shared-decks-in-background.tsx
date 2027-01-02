import { useSyncConnectionStatus } from '@/features/sync/hooks/use-sync-connection-status';
import { useSyncEncryptionStore } from '@/features/sync-encryption/stores/sync-encryption-store';
import { SharedDecksReader } from './shared-decks-reader';

export function SharedDecksInBackground() {
	const isConnected = useSyncConnectionStatus() === 'connected';
	const holdsKey = useSyncEncryptionStore((state) => state.status.state === 'on');
	return isConnected && holdsKey ? <SharedDecksReader /> : null;
}
