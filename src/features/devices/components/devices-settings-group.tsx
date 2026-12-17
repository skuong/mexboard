import { DeviceRow } from '@/features/devices/components/device-row';
import { useUserDevices } from '@/features/devices/hooks/use-user-devices';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsRow } from '@/features/preferences/components/settings-row';

const ADD_DEVICE_HINT = 'To add a device, sign in to Mexboard on it, then approve it here.';

/** The devices signed in to this account, as the phone's Devices tab shows them. */
export function DevicesSettingsGroup() {
	const { data: devices, isPending, error } = useUserDevices();

	return (
		<SettingsGroup title="Devices" footer={ADD_DEVICE_HINT}>
			{isPending && <SettingsRow label="Loading your devices…" />}
			{error && <SettingsRow label="Couldn't load your devices" description={error.message} />}
			{devices?.map((device) => (
				<DeviceRow key={device.id} device={device} />
			))}
		</SettingsGroup>
	);
}
