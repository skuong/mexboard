import { load } from '@tauri-apps/plugin-store';

/** Reads a value the Emoji tab saved in Mexboard's settings file. */
export async function readEmojiSetting(key: string): Promise<unknown> {
	const store = await load(import.meta.env.VITE_SETTINGS_FILE_NAME);
	return store.get<unknown>(key);
}

let pendingWrite: Promise<void> = Promise.resolve();

/**
 * Saves a value in Mexboard's settings file. Writes run one after another so
 * a quick series of changes can't finish out of order. A failed write is
 * ignored: the tab still works, it just won't remember the change.
 */
export function saveEmojiSetting(key: string, value: unknown): void {
	pendingWrite = pendingWrite
		.catch(() => undefined)
		.then(async () => {
			const store = await load(import.meta.env.VITE_SETTINGS_FILE_NAME);
			await store.set(key, value);
			await store.save();
		})
		.catch(() => undefined);
}
