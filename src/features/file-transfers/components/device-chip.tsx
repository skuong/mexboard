import { Check } from 'lucide-react';
import type { UserDevice } from '@/features/devices/lib/fetch-user-devices';
import { PLATFORM_ICON } from '@/features/devices/lib/platform-icon';
import { cn } from '@/lib/utils';

type DeviceChipProps = {
	device: UserDevice;
	isPicked: boolean;
	onToggle: () => void;
};

/** A device the user can pick in the send dialog. An app too old for files can't be picked. */
export function DeviceChip({ device, isPicked, onToggle }: DeviceChipProps) {
	const Icon = PLATFORM_ICON[device.platform];
	const canReceive = device.canReceiveFiles;

	return (
		<button
			type="button"
			onClick={onToggle}
			disabled={!canReceive}
			aria-pressed={isPicked}
			className={cn(
				'flex min-w-0 items-center gap-2 rounded-4xl border px-3 py-1.5 text-sm transition-colors',
				'cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
				isPicked ? 'border-primary bg-primary/10' : 'border-border hover:bg-muted/60',
			)}
		>
			{isPicked ? <Check className="size-4 text-primary" /> : <Icon className="size-4" />}
			<span className="truncate">{device.name}</span>
			{!canReceive && <span className="text-xs text-muted-foreground">update needed</span>}
		</button>
	);
}
