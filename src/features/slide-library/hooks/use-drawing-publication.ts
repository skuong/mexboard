import { useQuery } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { runCommand } from '@/lib/run-command';
import { fetchOwnedDeck } from '../lib/slide-library-api';

export const drawingPublicationKey = (fileName: string | null) => ['drawing-publication', fileName];

export function useDrawingPublication(fileName: string | null) {
	const server = useSyncServer();
	return useQuery({
		queryKey: drawingPublicationKey(fileName),
		enabled: fileName !== null && server !== null,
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
