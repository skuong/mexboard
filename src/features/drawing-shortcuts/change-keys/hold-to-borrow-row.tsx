import { Switch } from '@/components/ui/switch';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsRow } from '@/features/preferences/components/settings-row';
import { useDrawingKeys } from '../settings/use-drawing-keys';

/** Borrowing a tool is part of the left-hand keys, so only that preset offers it. */
export function HoldToBorrowRow() {
	const { keys, setBorrowsHeldTools } = useDrawingKeys();
	if (keys.preset !== 'leftHand') return null;

	return (
		<SettingsGroup>
			<SettingsRow
				label="Hold a tool key to borrow the tool"
				description="Hold the eraser key, erase, let go, and your pen is back"
			>
				<Switch
					aria-label="Hold a tool key to borrow the tool"
					checked={keys.borrowsHeldTools}
					onCheckedChange={setBorrowsHeldTools}
				/>
			</SettingsRow>
		</SettingsGroup>
	);
}
