import { useMutation, useQueryClient } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { editorExportScene } from '@/features/presentation/export/lib/editor-export-scene';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { runSharingCommand } from '../lib/run-sharing-command';
import type { GrantableRole } from '../lib/share-roles';
import { slidesShownInInvite } from '../lib/slides-shown-in-invite';
import { drawingShareQueryKey } from './use-drawing-share';

export type Invitation = { emails: string[]; role: GrantableRole; showsSlides: boolean };

/** Adds people to the drawing's share and emails them. */
export function useInvitePeople(fileName: string) {
	const server = useSyncServer();
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async ({ emails, role, showsSlides }: Invitation) => {
			if (!server) throw new Error('Sign in to share drawings.');
			const scene = editorExportScene(usePresentationEditorStore.getState());
			const shown = showsSlides ? await slidesShownInInvite(scene) : null;
			return runSharingCommand(commands.shareDrawing(server, fileName, emails, role, shown));
		},
		onSuccess: ({ share }) => queryClient.setQueryData(drawingShareQueryKey(fileName), share),
	});
}
