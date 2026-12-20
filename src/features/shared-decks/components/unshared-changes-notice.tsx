import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDrawingShare } from '../hooks/use-drawing-share';
import { useShareActions } from '../hooks/use-share-actions';
import { useShareDialogFileName } from '../hooks/use-share-dialog-file-name';

/** Shown when the saved drawing differs from what people received. */
export function UnsharedChangesNotice() {
	const fileName = useShareDialogFileName();
	const { data: share } = useDrawingShare(fileName);
	const { sendUpdate } = useShareActions(fileName);
	if (!share?.hasUnsharedChanges) return null;

	return (
		<div className="flex items-center gap-3 rounded-lg bg-muted px-3 py-2 text-sm">
			<RefreshCw className="size-4 shrink-0 text-muted-foreground" />
			<span className="flex-1">
				Your saved changes aren't shared yet. People still get version {share.version}.
				{sendUpdate.error && (
					<span className="block text-destructive">{sendUpdate.error.message}</span>
				)}
			</span>
			<Button size="sm" disabled={sendUpdate.isPending} onClick={() => sendUpdate.mutate()}>
				{sendUpdate.isPending ? 'Sending…' : 'Send update'}
			</Button>
		</div>
	);
}
