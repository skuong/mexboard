import { fetch as tauriFetch } from '@tauri-apps/plugin-http';
import type { SyncServer } from '@/bindings';
import { readThisDeviceId } from '@/features/devices/lib/read-this-device-id';

/**
 * Takes a device off the account. The server signs it out, closes its
 * connection and stops sending it anything. This computer stays signed in,
 * even when the device is this computer.
 */
export async function removeUserDevice(server: SyncServer, deviceId: string, signal?: AbortSignal) {
	const thisDeviceId = await readThisDeviceId();
	const response = await tauriFetch(
		`${server.apiBaseUrl}/api/devices/${encodeURIComponent(deviceId)}`,
		{
			method: 'DELETE',
			headers: {
				Authorization: `Bearer ${server.sessionToken}`,
				...(thisDeviceId && { 'X-Mexboard-Device-Id': thisDeviceId }),
			},
			signal,
		},
	);
	if (!response.ok) throw new Error(`Could not remove the device (${response.status})`);
}
