import { useUserDevices } from '@/features/devices/hooks/use-user-devices';

/** The account's other devices, which files can be sent to. This computer is left out. */
export function useReceivingDevices() {
	const { data: devices = [], isPending } = useUserDevices();
	return { devices: devices.filter((device) => !device.isThisDevice), isPending };
}

/** Names devices in transfer cards. Falls back to a plain word for a device no longer listed. */
export function useDeviceName() {
	const { data: devices = [] } = useUserDevices();
	return (deviceId: string) =>
		devices.find((device) => device.id === deviceId)?.name ?? 'another device';
}
