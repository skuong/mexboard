import { hostname, platform } from '@tauri-apps/plugin-os';

const NAME_BY_PLATFORM: Record<string, string> = {
	macos: 'Mac',
	windows: 'Windows PC',
	linux: 'Linux computer',
};

/** The name other devices see when this computer asks for the sync key. */
export async function getDeviceName(): Promise<string> {
	const name = await hostname().catch(() => null);
	return name?.trim() || NAME_BY_PLATFORM[platform()] || 'Computer';
}
