import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { commands, type SyncServer } from '@/bindings';
import { runCommand } from '@/lib/run-command';
import { useSharedDeckViewStore } from '../stores/shared-deck-view-store';
import { applySceneDocument } from './apply-scene-document';

export async function openSharedDeckInEditor(
	api: ExcalidrawImperativeAPI,
	server: SyncServer | null,
	deckId: string,
) {
	if (!server) throw new Error('Sign in to open drawings shared with you.');
	const { content, ...info } = await runCommand(commands.openReceivedDeck(server, deckId));
	await applySceneDocument(api, content);
	api.history.clear();
	useSharedDeckViewStore.getState().setOpenedDeck(info);
}
