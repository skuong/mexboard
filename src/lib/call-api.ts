import { fetch as tauriFetch } from '@tauri-apps/plugin-http';
import type { SyncServer } from '@/bindings';

/** Calls the API as the signed-in account. A refusal throws the API's own message. */
export async function callApi<Reply>(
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
