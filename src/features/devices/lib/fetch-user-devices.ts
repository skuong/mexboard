import { fetch as tauriFetch } from '@tauri-apps/plugin-http';
import type { SyncServer } from '@/bindings';

export type DevicePlatform = 'ios' | 'android' | 'linux' | 'windows' | 'macos';

/** How a device's sync key compares with the account's, as the server reports it. */
export type SyncKeyState = 'current' | 'old' | 'none' | 'unknown';

/** One of the account's devices, as GET /api/devices returns it. */
export type UserDevice = {
	id: string;
	name: string;
	platform: DevicePlatform;
	/** When the device last registered itself, in milliseconds since 1970. */
	lastSeenAt: number;
	isConnected: boolean;
	syncKeyState: SyncKeyState;
	/** False for an app too old to receive files. */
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
