import { load } from '@tauri-apps/plugin-store';

export async function readThisDeviceId(): Promise<string | null> {
	const settingsStore = await load(import.meta.env.VITE_SETTINGS_FILE_NAME);
	return (await settingsStore.get<string>('syncDeviceId')) ?? null;
}
