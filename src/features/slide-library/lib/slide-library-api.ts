import { fetch as tauriFetch } from '@tauri-apps/plugin-http';
import type { SyncServer } from '@/bindings';

export type PublicProfile = { handle: string; displayName: string };

export type DeckVisibility = 'listed' | 'unlisted';

/** One of this account's public decks, as GET /api/public-decks/:id returns it. */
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

/** Calls the API as the signed-in account. A refusal throws the API's own message. */
async function callApi<Reply>(
	server: SyncServer,
	path: string,
	init: { method?: string; json?: unknown; body?: BodyInit } = {},
): Promise<Reply> {
	const headers: Record<string, string> = { Authorization: `Bearer ${server.sessionToken}` };
	if (init.json !== undefined) headers['Content-Type'] = 'application/json';
	const response = await tauriFetch(`${server.apiBaseUrl}${path}`, {
		method: init.method ?? 'GET',
		headers,
		body: init.json !== undefined ? JSON.stringify(init.json) : init.body,
	});
	const text = await response.text();
	const reply: unknown = text ? JSON.parse(text) : null;
	if (!response.ok) {
		const error = (reply as { error?: unknown } | null)?.error;
		throw new Error(typeof error === 'string' ? error : `The server refused (${response.status})`);
	}
	return reply as Reply;
}

export async function fetchPublicProfile(server: SyncServer) {
	return (await callApi<{ profile: PublicProfile | null }>(server, '/api/public-profile')).profile;
}

export function savePublicProfile(server: SyncServer, profile: PublicProfile) {
	return callApi<{ profile: PublicProfile }>(server, '/api/public-profile', {
		method: 'PUT',
		json: profile,
	});
}

/** The deck, or null when the server no longer has it, such as after unpublishing on the site. */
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
