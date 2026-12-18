import { useQuery } from '@tanstack/react-query';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';
import { fetchUserDevices } from '@/features/devices/lib/fetch-user-devices';
import { readThisDeviceId } from '@/features/devices/lib/read-this-device-id';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';

/** The account's devices, with this computer first. Refreshes while Settings is open. */
export function useUserDevices() {
	const server = useSyncServer();

	return useQuery({
		queryKey: [QUERY_KEY.USER_DEVICES, server?.sessionToken],
		enabled: server !== null,
		refetchInterval: 15_000,
		queryFn: async () => {
			if (!server) return [];
			const [devices, thisDeviceId] = await Promise.all([
				fetchUserDevices(server),
				readThisDeviceId(),
			]);
			return devices
				.map((device) => ({ ...device, isThisDevice: device.id === thisDeviceId }))
				.sort((first, second) => Number(second.isThisDevice) - Number(first.isThisDevice));
		},
	});
}
