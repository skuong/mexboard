import { useState } from 'react';
import { commands } from '@/bindings';
import { Button } from '@/components/ui/button';
import { SettingRow } from '@/features/preferences/setting-row';
import { ConfirmDialog } from '@/features/sync-encryption/components/confirm-dialog';
import { EncryptionSectionTitle } from '@/features/sync-encryption/components/encryption-section-title';
import { StatusBadge } from '@/features/sync-encryption/components/status-badge';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { runEncryptionCommand } from '@/features/sync-encryption/lib/run-encryption-command';

type PendingChange = 'turn-on' | 'turn-off' | null;

/**
 * The server says encryption is off, but it wasn't turned off on this
 * computer. Nothing syncs until the user turns it off here too, so a server
 * that only claims it's off can't get clips sent as plain text.
 */
export function TurnedOffElsewhereSection() {
	const server = useSyncServer();
	const [pendingChange, setPendingChange] = useState<PendingChange>(null);
	const closeDialog = () => setPendingChange(null);
	const turnOn = async () => {
		if (server) await runEncryptionCommand(commands.resetSyncKey(server));
	};
	const turnOff = async () => {
		if (server) await runEncryptionCommand(commands.turnOffSyncEncryption(server));
	};

	return (
		<div className="flex flex-col">
			<EncryptionSectionTitle />
			<SettingRow label="Status" description="Turned off on another device. Sync is paused here.">
				<StatusBadge tone="waiting">Paused</StatusBadge>
			</SettingRow>
			<div className="flex gap-2 pt-2">
				<Button className="cursor-pointer" onClick={() => setPendingChange('turn-on')}>
					Turn on again
				</Button>
				<Button
					variant="destructive"
					className="cursor-pointer"
					onClick={() => setPendingChange('turn-off')}
				>
					Turn off here too
				</Button>
			</div>

			<ConfirmDialog
				isOpen={pendingChange === 'turn-on'}
				onClose={closeDialog}
				title="Turn encryption on again?"
				description="This computer makes a new key. Your other devices will need its approval, and older clips can't be opened."
				confirmLabel="Turn on"
				onConfirm={turnOn}
			/>
			<ConfirmDialog
				isOpen={pendingChange === 'turn-off'}
				onClose={closeDialog}
				title="Turn off encryption on this computer?"
				description="Clips from this computer will be sent so the Mexboard server can read them. If you didn't turn it off yourself, turn it on again instead."
				confirmLabel="Turn off"
				onConfirm={turnOff}
			/>
		</div>
	);
}
