import { useMutation, useQueryClient } from '@tanstack/react-query';
import { commands, type DrawingShare, type SyncServer } from '@/bindings';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { runSharingCommand } from '../lib/run-sharing-command';
import type { GrantableRole } from '../lib/share-roles';
import { drawingShareQueryKey } from './use-drawing-share';

type ShareAction<Input> = (
	server: SyncServer,
	fileName: string,
	input: Input,
) => Promise<DrawingShare | null>;

/** A change to the share that updates the dialog with what the server sent back. */
function useShareAction<Input>(fileName: string, action: ShareAction<Input>) {
	const server = useSyncServer();
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: Input) => {
			if (!server) throw new Error('Sign in to share drawings.');
			return action(server, fileName, input);
		},
		onSuccess: (share) => queryClient.setQueryData(drawingShareQueryKey(fileName), share),
	});
}

/** Everything the owner can do in the Share dialog. */
export function useShareActions(fileName: string) {
	return {
		invite: useShareAction(
			fileName,
			(server, file, input: { emails: string[]; role: GrantableRole }) =>
				runSharingCommand(commands.shareDrawing(server, file, input.emails, input.role)),
		),
		sendUpdate: useShareAction<void>(fileName, (server, file) =>
			runSharingCommand(commands.sendDrawingUpdate(server, file)),
		),
		changeRole: useShareAction(
			fileName,
			(server, file, input: { memberId: string; role: GrantableRole }) =>
				runSharingCommand(commands.changeShareRole(server, file, input.memberId, input.role)),
		),
		removePerson: useShareAction(fileName, (server, file, memberId: string) =>
			runSharingCommand(commands.removeSharePerson(server, file, memberId)),
		),
		stopSharing: useShareAction<void>(fileName, async (server, file) => {
			await runSharingCommand(commands.stopSharingDrawing(server, file));
			return null;
		}),
	};
}
