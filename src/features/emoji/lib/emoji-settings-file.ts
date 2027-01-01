import { load } from '@tauri-apps/plugin-store';

export async function readEmojiSetting(key: string): Promise<unknown> {
	const store = await load(import.meta.env.VITE_SETTINGS_FILE_NAME);
	return store.get<unknown>(key);
}

let pendingWrite: Promise<void> = Promise.resolve();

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
