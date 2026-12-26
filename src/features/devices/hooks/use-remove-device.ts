import { useMutation, useQueryClient } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';
import type { UserDevice } from '@/features/devices/lib/fetch-user-devices';
import { removeUserDevice } from '@/features/devices/lib/remove-user-device';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { toErrorMessage } from '@/features/sync-encryption/lib/to-error-message';
import { runCommand } from '@/lib/run-command';

type DeviceRemoval = { device: UserDevice; makesNewKey: boolean };

/**
 * Removes another device, then replaces the encryption key if asked. In that
 * order, so the removed device never hears about the new key.
 */
export function useRemoveDevice() {
	const server = useSyncServer();
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({ device, makesNewKey }: DeviceRemoval) => {
			if (!server) throw new Error('Sign in again to remove a device.');
			await removeUserDevice(server, device.id);
			if (!makesNewKey) return;
			await runCommand(commands.resetSyncKey(server)).catch((error: unknown) => {
				throw new Error(
					`${device.name} was removed, but the new key wasn't made. ${toErrorMessage(error)}`,
				);
			});
		},
		onSettled: () => queryClient.invalidateQueries({ queryKey: [QUERY_KEY.USER_DEVICES] }),
	});
}
