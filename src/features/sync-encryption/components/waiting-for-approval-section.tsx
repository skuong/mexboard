import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { commands } from '@/bindings';
import { Button } from '@/components/ui/button';
import { SettingRow } from '@/features/preferences/setting-row';
import { ConfirmDialog } from '@/features/sync-encryption/components/confirm-dialog';
import { EncryptionSectionTitle } from '@/features/sync-encryption/components/encryption-section-title';
import { PairingCode } from '@/features/sync-encryption/components/pairing-code';
import { SettingSeparator } from '@/features/sync-encryption/components/setting-separator';
import {
	formatMinutesAndSeconds,
	useSecondsLeft,
} from '@/features/sync-encryption/hooks/use-seconds-left';
import { useSyncKeyRequest } from '@/features/sync-encryption/hooks/use-sync-key-request';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { runEncryptionCommand } from '@/features/sync-encryption/lib/run-encryption-command';

/** This computer has no key yet: it shows a code to approve on another device. */
export function WaitingForApprovalSection() {
	const server = useSyncServer();
	const { request, problem, askAgain } = useSyncKeyRequest();
	const secondsLeft = useSecondsLeft(request?.expiresAt ?? null);
	const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
	const resetKey = async () => {
		if (server) await runEncryptionCommand(commands.resetSyncKey(server));
	};

	return (
		<div className="flex flex-col">
			<EncryptionSectionTitle />
			<p className="pt-1 pb-3 text-[11px] leading-4 text-muted-foreground">
				Your clips are encrypted. Open Mexboard on your phone or another computer and approve this
				one when it shows this code.
			</p>
			{request && <PairingCode code={request.pairingCode} />}
			{request && !problem && (
				<p className="flex items-center justify-center gap-1.5 py-3 text-xs text-muted-foreground">
					<Loader2 className="size-3 animate-spin" />
					Waiting for approval, {formatMinutesAndSeconds(secondsLeft)} left
				</p>
			)}
			{problem && (
				<div className="flex items-center justify-center gap-2 py-3 text-xs text-muted-foreground">
					{problem}
					<Button size="xs" variant="outline" className="cursor-pointer" onClick={askAgain}>
						Ask again
					</Button>
				</div>
			)}
			<SettingSeparator />
			<SettingRow
				label="No other devices?"
				description="Reset the key. Clips sent before can't be opened."
			>
				<Button
					size="sm"
					variant="destructive"
					className="cursor-pointer"
					onClick={() => setIsResetDialogOpen(true)}
				>
					Reset
				</Button>
			</SettingRow>
			<ConfirmDialog
				isOpen={isResetDialogOpen}
				onClose={() => setIsResetDialogOpen(false)}
				title="Reset the encryption key?"
				description="Your other devices will need this computer's approval, and clips sent before the reset can't be opened."
				confirmLabel="Reset key"
				onConfirm={resetKey}
			/>
		</div>
	);
}
