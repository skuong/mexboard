import { Check, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { useSyncEncryptionStore } from '@/features/sync-encryption/stores/sync-encryption-store';

const POINTS = [
	'Only your devices can read your clips, not the Mexboard server',
	'To add your phone, approve it here when it shows a 6-digit code',
	'Built to stay safe against quantum computers',
];

/** Shown once, when this computer made the account's key and turned encryption on. */
export function FirstStartDialog() {
	const isOpen = useSyncEncryptionStore((state) => state.isFirstStartNoticeOpen);
	const setOpen = useSyncEncryptionStore((state) => state.setFirstStartNoticeOpen);

	return (
		<Dialog open={isOpen} onOpenChange={setOpen}>
			<DialogContent>
				<div className="flex size-9 items-center justify-center rounded-4xl bg-muted">
					<ShieldCheck className="size-4.5" />
				</div>
				<DialogHeader>
					<DialogTitle>Your clips are end-to-end encrypted</DialogTitle>
					<DialogDescription>
						Mexboard made a private key and saved it in this computer's keyring.
					</DialogDescription>
				</DialogHeader>
				<ul className="grid gap-2 text-[13px] leading-[18px]">
					{POINTS.map((point) => (
						<li key={point} className="flex items-start gap-2">
							<Check className="mt-0.5 size-3.5 shrink-0 text-teal-400" />
							{point}
						</li>
					))}
				</ul>
				<DialogFooter>
					<Button className="cursor-pointer" onClick={() => setOpen(false)}>
						Got it
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
