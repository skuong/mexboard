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
import { drawingName } from '@/features/drawing-files/lib/drawing-name';
import { useDrawingShare } from '../hooks/use-drawing-share';
import { useShareActions } from '../hooks/use-share-actions';
import { useShareDialogFileName } from '../hooks/use-share-dialog-file-name';
import { useShareDialogStore } from '../stores/share-dialog-store';
import { ShareInviteForm } from './share-invite-form';
import { SharePeopleList } from './share-people-list';
import { UnsharedChangesNotice } from './unshared-changes-notice';

/** Shares the open drawing with other Mexboard accounts. */
export function ShareDialog() {
	const fileName = useShareDialogStore((state) => state.fileName);
	const closeDialog = useShareDialogStore((state) => state.closeDialog);

	return (
		<Dialog open={fileName !== null} onOpenChange={(open) => !open && closeDialog()}>
			<DialogContent className="sm:max-w-xl *:min-w-0">
				{fileName && (
					<>
						<DialogHeader>
							<DialogTitle>Share “{drawingName(fileName)}”</DialogTitle>
							<DialogDescription>
								People you add get an email, and open the slides in Mexboard.
							</DialogDescription>
						</DialogHeader>
						<ShareInviteForm />
						<UnsharedChangesNotice />
						<SharePeopleList />
						<ShareDialogFooter />
					</>
				)}
			</DialogContent>
		</Dialog>
	);
}

function ShareDialogFooter() {
	const fileName = useShareDialogFileName();
	const closeDialog = useShareDialogStore((state) => state.closeDialog);
	const { data: share } = useDrawingShare(fileName);
	const [confirmingStop, setConfirmingStop] = useState(false);

	if (confirmingStop) return <StopSharingConfirmation onCancel={() => setConfirmingStop(false)} />;
	return (
		<DialogFooter className="items-center">
			{share && (
				<Button variant="destructive" onClick={() => setConfirmingStop(true)}>
					Stop sharing
				</Button>
			)}
			<Button onClick={closeDialog}>Done</Button>
		</DialogFooter>
	);
}

/** Asks once more, because stopping takes the deck away from everyone. */
function StopSharingConfirmation({ onCancel }: { onCancel: () => void }) {
	const { stopSharing } = useShareActions(useShareDialogFileName());
	return (
		<DialogFooter className="items-center">
			<p className="mr-auto text-sm">
				Stop sharing? Everyone loses access, and the server deletes its copy.
				{stopSharing.error && (
					<span className="block text-destructive">{stopSharing.error.message}</span>
				)}
			</p>
			<Button variant="outline" onClick={onCancel}>
				Keep sharing
			</Button>
			<Button
				variant="destructive"
				disabled={stopSharing.isPending}
				onClick={() => stopSharing.mutate(undefined, { onSuccess: onCancel })}
			>
				{stopSharing.isPending ? 'Stopping…' : 'Stop sharing'}
			</Button>
		</DialogFooter>
	);
}
