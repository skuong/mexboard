import { useQuery } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { runCommand } from '@/lib/run-command';
import { fetchOwnedDeck } from '../lib/slide-library-api';

export const drawingPublicationKey = (fileName: string | null) => ['drawing-publication', fileName];

/**
 * The drawing's public deck as the server has it now, and whether the drawing
 * changed since it was published; null when it isn't published.
 */
export function useDrawingPublication(fileName: string | null) {
	const server = useSyncServer();
	return useQuery({
		queryKey: drawingPublicationKey(fileName),
		enabled: fileName !== null && server !== null,
		// Waits for the internet: a failed check would read as "not published".
		networkMode: 'online',
		queryFn: async () => {
			if (!fileName || !server) return null;
			const local = await runCommand(commands.getDrawingPublication(fileName));
			if (!local) return null;
			const deck = await fetchOwnedDeck(server, local.deckId);
			return deck ? { deck, hasUnpublishedChanges: local.hasUnpublishedChanges } : null;
		},
	});
}
