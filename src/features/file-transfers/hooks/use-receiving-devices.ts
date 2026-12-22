import { useUserDevices } from '@/features/devices/hooks/use-user-devices';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';

/** The account's other devices, which files can be sent to. This computer is left out. */
export function useReceivingDevices() {
	const isSignedIn = useSyncServer() !== null;
	// Signed out, the devices query never runs, so it stays pending without loading.
	const { data: devices = [], isLoading } = useUserDevices();
	return { devices: devices.filter((device) => !device.isThisDevice), isLoading, isSignedIn };
}

/** Names devices in transfer cards. Falls back to a plain word for a device no longer listed. */
export function useDeviceName() {
	const { data: devices = [] } = useUserDevices();
	return (deviceId: string) =>
		devices.find((device) => device.id === deviceId)?.name ?? 'another device';
}
