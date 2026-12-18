import { load } from '@tauri-apps/plugin-store';

/** The id this computer registers under. The Rust side creates it the first time it connects. */
export async function readThisDeviceId(): Promise<string | null> {
	const settingsStore = await load(import.meta.env.VITE_SETTINGS_FILE_NAME);
	return (await settingsStore.get<string>('syncDeviceId')) ?? null;
}
