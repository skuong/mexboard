import { useState } from 'react';
import { commands, type KeyRequestPrompt } from '@/bindings';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { PairingCode } from '@/features/sync-encryption/components/pairing-code';
import {
	formatMinutesAndSeconds,
	useSecondsLeft,
} from '@/features/sync-encryption/hooks/use-seconds-left';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { toErrorMessage } from '@/features/sync-encryption/lib/to-error-message';
import { useSyncEncryptionStore } from '@/features/sync-encryption/stores/sync-encryption-store';

/** Opens when a new device asks for the key, one request at a time. */
export function ApproveDeviceDialog() {
	const prompt = useSyncEncryptionStore((state) => state.keyRequestPrompts[0]);
	return prompt ? <ApproveDeviceDialogContent key={prompt.id} prompt={prompt} /> : null;
}

function ApproveDeviceDialogContent({ prompt }: { prompt: KeyRequestPrompt }) {
	const server = useSyncServer();
	const removePrompt = useSyncEncryptionStore((state) => state.removeKeyRequestPrompt);
	const secondsLeft = useSecondsLeft(prompt.expiresAt);
	const [isWorking, setIsWorking] = useState(false);
	const [problem, setProblem] = useState<string | null>(null);

	const answer = async (approve: boolean) => {
		if (!server) return;
		setIsWorking(true);
		const result = approve
			? await commands.approveSyncKeyRequest(server, prompt.id, prompt.pairingCode)
			: await commands.denySyncKeyRequest(server, prompt.id);
		setIsWorking(false);
		if (result.status === 'error') return setProblem(toErrorMessage(result.error));
		removePrompt(prompt.id);
	};

	// Closing only hides the request; it stays open on the server until it expires.
	return (
		<Dialog open onOpenChange={(open) => !open && removePrompt(prompt.id)}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Approve {prompt.deviceName}?</DialogTitle>
					<DialogDescription>
						It's asking for the key to read your clips. Approve it only if {prompt.deviceName} shows
						this same code right now.
					</DialogDescription>
				</DialogHeader>
				<div className="py-1">
					<PairingCode code={prompt.pairingCode} />
				</div>
				<p className="text-center text-xs text-muted-foreground">
					{secondsLeft > 0
						? `Open for ${formatMinutesAndSeconds(secondsLeft)} more`
						: 'This request has expired'}
				</p>
				{problem && <p className="text-sm text-destructive">{problem}</p>}
				<DialogFooter>
					{secondsLeft > 0 ? (
						<Button
							variant="outline"
							className="cursor-pointer"
							disabled={isWorking}
							onClick={() => void answer(false)}
						>
							Deny
						</Button>
					) : (
						<Button
							variant="outline"
							className="cursor-pointer"
							onClick={() => removePrompt(prompt.id)}
						>
							Close
						</Button>
					)}
					<Button
						className="cursor-pointer"
						disabled={isWorking || secondsLeft === 0}
						onClick={() => void answer(true)}
					>
						Approve
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
