import type { SyncServer } from '@/bindings';
import { callApi } from '@/lib/call-api';

export type PublicProfile = { handle: string; displayName: string };

export type DeckVisibility = 'listed' | 'unlisted';

export type OwnedPublicDeck = {
	id: string;
	slug: string;
	title: string;
	description: string;
	tags: string[];
	visibility: DeckVisibility;
	allowCopy: boolean;
	includeNotes: boolean;
	status: 'draft' | 'live' | 'hidden' | 'removed';
	currentVersion: number | null;
	viewCount: number;
	copyCount: number;
};

export type PublishSettings = {
	title: string;
	description: string;
	tags: string[];
	visibility: DeckVisibility;
	allowCopy: boolean;
	includeNotes: boolean;
};

export type DraftFileName = 'deck.json' | 'cover.png' | 'source.excalidraw';

export async function fetchPublicProfile(server: SyncServer) {
	return (await callApi<{ profile: PublicProfile | null }>(server, '/api/public-profile')).profile;
}

export function savePublicProfile(server: SyncServer, profile: PublicProfile) {
	return callApi<{ profile: PublicProfile }>(server, '/api/public-profile', {
		method: 'PUT',
		json: profile,
	});
}

export async function fetchOwnedDeck(server: SyncServer, deckId: string) {
	try {
		return (await callApi<{ deck: OwnedPublicDeck }>(server, `/api/public-decks/${deckId}`)).deck;
	} catch {
		return null;
	}
}

export async function createPublicDeck(server: SyncServer, title: string) {
	return (
		await callApi<{ deckId: string }>(server, '/api/public-decks', {
			method: 'POST',
			json: { title },
		})
	).deckId;
}

export function uploadDraftFile(
	server: SyncServer,
	deckId: string,
	name: DraftFileName,
	body: Blob | string,
) {
	return callApi<null>(server, `/api/public-decks/${deckId}/draft/${name}`, {
		method: 'PUT',
		body,
	});
}

export function publishDraft(server: SyncServer, deckId: string, settings: PublishSettings) {
	return callApi<{ slug: string; version: number; status: 'live' | 'hidden' }>(
		server,
		`/api/public-decks/${deckId}/publish`,
		{ method: 'POST', json: { ...settings, acceptedLibraryRules: true } },
	);
}

export function unpublishDeck(server: SyncServer, deckId: string) {
	return callApi<null>(server, `/api/public-decks/${deckId}`, { method: 'DELETE' });
}
