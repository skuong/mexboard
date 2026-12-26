import { useState } from 'react';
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
import { useWindowEvent } from '@/hooks/use-window-event';

/** Signs this computer out when another device removes it, and says why it stopped syncing. */
export function RemovedFromAccountDialog() {
	const [isOpen, setIsOpen] = useState(false);

	useWindowEvent('sync::device-removed', () => {
		setIsOpen(true);
		endSignInHere().catch((error) => console.error('Could not sign out here:', error));
	});

	return (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>This computer was removed from your account</DialogTitle>
					<DialogDescription>
						Another of your devices removed it, so it no longer syncs. Your clips are still here. To
						sync again, sign in under Settings, Cloud.
					</DialogDescription>
				</DialogHeader>
				<DialogFooter>
					<Button className="cursor-pointer" onClick={() => setIsOpen(false)}>
						Got it
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
