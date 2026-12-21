import { useMutation, useQueryClient } from '@tanstack/react-query';
import { commands, type SyncServer } from '@/bindings';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { runCommand } from '@/lib/run-command';
import { buildPublicCopy } from '../lib/build-public-copy';
import * as api from '../lib/slide-library-api';
import { usePublishDialogStore } from '../stores/publish-dialog-store';
import { usePublishedPanelStore } from '../stores/published-panel-store';
import { drawingPublicationKey } from './use-drawing-publication';

/** The drawing's public deck if it has one on the server, or a new draft. */
async function findOrCreateDeck(server: SyncServer, fileName: string, title: string) {
	const local = await runCommand(commands.getDrawingPublication(fileName));
	const existing = local && (await api.fetchOwnedDeck(server, local.deckId));
	return existing ? existing.id : api.createPublicDeck(server, title);
}

/**
 * Publishes the dialog's drawing: saves the public name the first time,
 * uploads the deck, cover and (when copies are allowed) the drawing file,
 * then publishes and opens the published panel.
 */
export function usePublishDrawing() {
	const server = useSyncServer();
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async () => {
			const { fileName, scene, form } = usePublishDialogStore.getState();
			if (!server) throw new Error('Sign in to publish.');
			if (!fileName || !scene) throw new Error('Save the drawing first.');
			if (form.handle) {
				await api.savePublicProfile(server, { handle: form.handle, displayName: form.displayName });
			}
			const copy = await buildPublicCopy(scene, form);
			const deckId = await findOrCreateDeck(server, fileName, form.title);
			await api.uploadDraftFile(server, deckId, 'deck.json', copy.deckJson);
			await api.uploadDraftFile(server, deckId, 'cover.png', copy.cover);
			if (form.allowCopy) {
				const drawing = await runCommand(commands.readDrawing(fileName));
				await api.uploadDraftFile(server, deckId, 'source.excalidraw', drawing);
			}
			const { title, description, tags, visibility, allowCopy, includeNotes } = form;
			await api.publishDraft(server, deckId, {
				title,
				description,
				tags,
				visibility,
				allowCopy,
				includeNotes,
			});
			await runCommand(commands.rememberDrawingPublication(fileName, deckId));
			return fileName;
		},
		onSuccess: async (fileName) => {
			await queryClient.invalidateQueries({ queryKey: drawingPublicationKey(fileName) });
			await queryClient.invalidateQueries({ queryKey: ['public-profile'] });
			usePublishDialogStore.getState().closeDialog();
			usePublishedPanelStore.getState().openPanel(fileName);
		},
	});
}
