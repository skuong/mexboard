import { useMutation, useQueryClient } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { runSharingCommand } from '../lib/run-sharing-command';
import { RECEIVED_DECKS_QUERY_KEY } from './use-received-decks';

/** Opening, copying and leaving a deck someone shared. */
export function useReceivedDeckActions(deckId: string) {
	const server = useSyncServer();
	const queryClient = useQueryClient();
	const requireServer = () => {
		if (!server) throw new Error('Sign in to use drawings shared with you.');
		return server;
	};

	return {
		open: useMutation({
			mutationFn: () => runSharingCommand(commands.openSharedDeckWindow(deckId)),
		}),
		saveCopy: useMutation({
			mutationFn: () => runSharingCommand(commands.saveReceivedDeckCopy(requireServer(), deckId)),
		}),
		leave: useMutation({
			mutationFn: () => runSharingCommand(commands.leaveReceivedDeck(requireServer(), deckId)),
			onSuccess: () => queryClient.invalidateQueries({ queryKey: RECEIVED_DECKS_QUERY_KEY }),
		}),
	};
}
