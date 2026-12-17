import { Laptop, type LucideIcon, Monitor, Smartphone } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type {
	DevicePlatform,
	SyncKeyState,
	UserDevice,
} from '@/features/devices/lib/fetch-user-devices';
import { formatLastSeen } from '@/features/devices/lib/format-last-seen';
import { SettingsRow } from '@/features/preferences/components/settings-row';
import { useSyncEncryptionStore } from '@/features/sync-encryption/stores/sync-encryption-store';

const PLATFORM_ICON: Record<DevicePlatform, LucideIcon> = {
	ios: Smartphone,
	android: Smartphone,
	macos: Laptop,
	windows: Monitor,
	linux: Monitor,
};

const KEY_STATE_LABEL: Record<SyncKeyState, string | null> = {
	current: 'Has the key',
	old: 'Has an old key',
	none: 'Waiting for the key',
	unknown: null,
};

export function DeviceRow({ device }: { device: UserDevice & { isThisDevice: boolean } }) {
	const isEncryptionOn = useSyncEncryptionStore((state) => state.status.state === 'on');
	const connection = device.isConnected ? 'Connected' : formatLastSeen(device.lastSeenAt);
	const keyState = isEncryptionOn ? KEY_STATE_LABEL[device.syncKeyState] : null;

	return (
		<SettingsRow
			icon={PLATFORM_ICON[device.platform]}
			label={device.name}
			description={keyState ? `${connection} · ${keyState}` : connection}
		>
			{device.isThisDevice && <Badge variant="secondary">This computer</Badge>}
		</SettingsRow>
	);
}
