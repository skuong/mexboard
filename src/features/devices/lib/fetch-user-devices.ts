import { fetch as tauriFetch } from '@tauri-apps/plugin-http';
import type { SyncServer } from '@/bindings';

export type DevicePlatform = 'ios' | 'android' | 'linux' | 'windows' | 'macos';

export type SyncKeyState = 'current' | 'old' | 'none' | 'unknown';

export type UserDevice = {
	id: string;
	name: string;
	platform: DevicePlatform;
	lastSeenAt: number;
	isConnected: boolean;
	syncKeyState: SyncKeyState;
	canReceiveFiles: boolean;
};

export async function fetchUserDevices(server: SyncServer): Promise<UserDevice[]> {
	const response = await tauriFetch(`${server.apiBaseUrl}/api/devices`, {
		headers: { Authorization: `Bearer ${server.sessionToken}` },
	});
	if (!response.ok) throw new Error(`Could not load your devices (${response.status})`);
	const body = (await response.json()) as { devices: UserDevice[] };
	return body.devices;
}
