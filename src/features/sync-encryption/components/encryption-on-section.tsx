import { useState } from 'react';
import { commands } from '@/bindings';
import { Button } from '@/components/ui/button';
import { SettingRow } from '@/features/preferences/setting-row';
import { ConfirmDialog } from '@/features/sync-encryption/components/confirm-dialog';
import { EncryptionSectionTitle } from '@/features/sync-encryption/components/encryption-section-title';
import { SecurityCode } from '@/features/sync-encryption/components/security-code';
import { SettingSeparator } from '@/features/sync-encryption/components/setting-separator';
import { StatusBadge } from '@/features/sync-encryption/components/status-badge';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { runEncryptionCommand } from '@/features/sync-encryption/lib/run-encryption-command';

type PendingChange = 'reset-key' | 'turn-off' | null;

export function EncryptionOnSection({ securityCode }: { securityCode: string }) {
	const server = useSyncServer();
	const [pendingChange, setPendingChange] = useState<PendingChange>(null);
	const closeDialog = () => setPendingChange(null);
	const resetKey = async () => {
		if (server) await runEncryptionCommand(commands.resetSyncKey(server));
	};
	const turnOff = async () => {
		if (server) await runEncryptionCommand(commands.turnOffSyncEncryption(server));
	};

	return (
		<div className="flex flex-col">
			<EncryptionSectionTitle />
			<SettingRow
				label="Status"
				description="Clips are locked on this computer before they're sent"
			>
				<StatusBadge tone="good">On</StatusBadge>
			</SettingRow>
			<SettingSeparator />
			<SecurityCode code={securityCode} />
			<SettingSeparator />
			<SettingRow
				label="Add a device"
				description="Sign in on it, then approve it here with its 6-digit code"
			/>
			<SettingSeparator />
			<div className="flex gap-2 pt-2">
				<Button
					variant="outline"
					className="cursor-pointer"
					onClick={() => setPendingChange('reset-key')}
				>
					Reset key
				</Button>
				<Button
					variant="destructive"
					className="cursor-pointer"
					onClick={() => setPendingChange('turn-off')}
				>
					Turn off
				</Button>
			</div>

			<ConfirmDialog
				isOpen={pendingChange === 'reset-key'}
				onClose={closeDialog}
				title="Reset the encryption key?"
				description="Your other devices will need your approval again, and clips sent before the reset can't be opened."
				confirmLabel="Reset key"
				onConfirm={resetKey}
			/>
			<ConfirmDialog
				isOpen={pendingChange === 'turn-off'}
				onClose={closeDialog}
				title="Turn off end-to-end encryption?"
				description="New clips will be sent so the Mexboard server can read them. You can turn encryption back on here."
				confirmLabel="Turn off"
				onConfirm={turnOff}
			/>
		</div>
	);
}
