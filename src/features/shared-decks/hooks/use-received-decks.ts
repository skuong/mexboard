import { queryOptions, useQuery } from '@tanstack/react-query';
import { commands, type SyncServer } from '@/bindings';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { runCommand } from '@/lib/run-command';

export const RECEIVED_DECKS_QUERY_KEY = ['received-decks'] as const;

export const receivedDecksQuery = (server: SyncServer | null) =>
	queryOptions({
		queryKey: RECEIVED_DECKS_QUERY_KEY,
		enabled: server !== null,
		queryFn: () => {
			if (!server) throw new Error('Sign in to see drawings shared with you.');
			return runCommand(commands.listReceivedDecks(server));
		},
	});

/** Decks other people shared with this account. */
export function useReceivedDecks() {
	return useQuery({ ...receivedDecksQuery(useSyncServer()), refetchOnWindowFocus: true });
}
