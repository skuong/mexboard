import { useMutation } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { runCommand } from '@/lib/run-command';
import { useLibraryCopyStore } from '../stores/library-copy-store';

/** Saves the requested library deck as a new drawing and opens it. */
export function useCopyLibraryDeck() {
	const server = useSyncServer();
	return useMutation({
		mutationFn: async (deckId: string) => {
			if (!server) throw new Error('Sign in to Mexboard to copy decks.');
			const fileName = await runCommand(commands.copyLibraryDeck(server, deckId));
			await runCommand(commands.openDrawWindow(fileName));
		},
		onSuccess: () => useLibraryCopyStore.getState().dismissRequest(),
	});
}
