import { useUserDevices } from '@/features/devices/hooks/use-user-devices';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';

export function useReceivingDevices() {
	const isSignedIn = useSyncServer() !== null;
	const { data: devices = [], isLoading } = useUserDevices();
	return { devices: devices.filter((device) => !device.isThisDevice), isLoading, isSignedIn };
}

export function useDeviceName() {
	const { data: devices = [] } = useUserDevices();
	return (deviceId: string) =>
		devices.find((device) => device.id === deviceId)?.name ?? 'another device';
}
