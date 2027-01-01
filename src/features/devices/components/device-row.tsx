import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { SyncKeyState, UserDevice } from '@/features/devices/lib/fetch-user-devices';
import { formatLastSeen } from '@/features/devices/lib/format-last-seen';
import { PLATFORM_ICON } from '@/features/devices/lib/platform-icon';
import { SettingsRow } from '@/features/preferences/components/settings-row';
import { useSyncEncryptionStore } from '@/features/sync-encryption/stores/sync-encryption-store';

const KEY_STATE_LABEL: Record<SyncKeyState, string | null> = {
	current: 'Has the key',
	old: 'Has an old key',
	none: 'Waiting for the key',
	unknown: null,
};

type DeviceRowProps = {
	device: UserDevice & { isThisDevice: boolean };
	onRemove: () => void;
};

export function DeviceRow({ device, onRemove }: DeviceRowProps) {
	const isEncryptionOn = useSyncEncryptionStore((state) => state.status.state === 'on');
	const connection = device.isConnected ? 'Connected' : formatLastSeen(device.lastSeenAt);
	const keyState = isEncryptionOn ? KEY_STATE_LABEL[device.syncKeyState] : null;

	return (
		<SettingsRow
			icon={PLATFORM_ICON[device.platform]}
			label={device.name}
			description={keyState ? `${connection} · ${keyState}` : connection}
		>
			{device.isThisDevice ? (
				<Badge variant="secondary">This computer</Badge>
			) : (
				<Button
					variant="outline"
					size="sm"
					className="cursor-pointer"
					aria-label={`Remove ${device.name}`}
					onClick={onRemove}
				>
					Remove
				</Button>
			)}
		</SettingsRow>
	);
}
