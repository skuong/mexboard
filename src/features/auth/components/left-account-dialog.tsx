import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { endSignInHere } from '@/features/auth/lib/sign-out';
import {
	type ReasonForLeaving,
	useLeftAccountStore,
} from '@/features/auth/stores/left-account-store';
import { useWindowEvent } from '@/hooks/use-window-event';

const EXPLANATIONS: Record<ReasonForLeaving, { title: string; description: string }> = {
	'computer-removed': {
		title: 'This computer was removed from your account',
		description:
			'Another of your devices removed it, so it no longer syncs. Your clips are still here. To sync again, sign in under Settings, Cloud.',
	},
	'account-deleted-here': {
		title: 'Your account is deleted',
		description:
			'Your other devices are signed out. Your clips and drawings on this computer are still here, and Mexboard keeps working without an account.',
	},
	'account-deleted-elsewhere': {
		title: 'Your account was deleted',
		description:
			'It was deleted from another device or on mexboard.com, so this computer no longer syncs. Your clips and drawings are still here.',
	},
};

export function LeftAccountDialog() {
	const { reason, showReason, dismiss } = useLeftAccountStore();

	useWindowEvent<string | null>('sync::device-removed', (removalReason) => {
		showReason(
			removalReason === 'account-deleted' ? 'account-deleted-elsewhere' : 'computer-removed',
		);
		endSignInHere().catch((error) => console.error('Could not sign out here:', error));
	});

	if (!reason) return null;
	const { title, description } = EXPLANATIONS[reason];

	return (
		<Dialog open onOpenChange={dismiss}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{title}</DialogTitle>
					<DialogDescription>{description}</DialogDescription>
				</DialogHeader>
				<DialogFooter>
					<Button className="cursor-pointer" onClick={dismiss}>
						Got it
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
