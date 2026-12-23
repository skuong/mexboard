import { DeviceChip } from '@/features/file-transfers/components/device-chip';
import { useReceivingDevices } from '@/features/file-transfers/hooks/use-receiving-devices';

type SendFilesDeviceListProps = {
	pickedIds: string[];
	onChange: (pickedIds: string[]) => void;
};

/** The account's other devices as chips, with the picked ones marked. */
export function SendFilesDeviceList({ pickedIds, onChange }: SendFilesDeviceListProps) {
	const { devices, isLoading, isSignedIn } = useReceivingDevices();

	if (!isSignedIn) {
		return (
			<p className="text-sm text-muted-foreground">
				Sign in to Mexboard in Settings &gt; Cloud to send files to your devices.
			</p>
		);
	}
	if (isLoading) return <p className="text-sm text-muted-foreground">Loading devices…</p>;
	if (devices.length === 0) {
		return (
			<p className="text-sm text-muted-foreground">
				Sign in to Mexboard on another device to send it files.
			</p>
		);
	}

	const toggle = (deviceId: string) =>
		onChange(
			pickedIds.includes(deviceId)
				? pickedIds.filter((id) => id !== deviceId)
				: [...pickedIds, deviceId],
		);

	return (
		<div className="flex flex-wrap gap-2">
			{devices.map((device) => (
				<DeviceChip
					key={device.id}
					device={device}
					isPicked={pickedIds.includes(device.id)}
					onToggle={() => toggle(device.id)}
				/>
			))}
		</div>
	);
}
