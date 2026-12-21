import { useMutation, useQueryClient } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { runCommand } from '@/lib/run-command';
import { unpublishDeck } from '../lib/slide-library-api';
import { drawingPublicationKey } from './use-drawing-publication';

/** Takes the drawing's deck off mexboard.com; its page stops working. */
export function useUnpublishDrawing(fileName: string | null) {
	const server = useSyncServer();
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (deckId: string) => {
			if (!server || !fileName) throw new Error('Sign in to unpublish.');
			await unpublishDeck(server, deckId);
			await runCommand(commands.forgetDrawingPublication(fileName));
		},
		onSuccess: () => queryClient.invalidateQueries({ queryKey: drawingPublicationKey(fileName) }),
	});
}
