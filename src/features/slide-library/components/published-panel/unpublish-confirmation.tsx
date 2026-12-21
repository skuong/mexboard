import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { usePanelPublication } from '../../hooks/use-panel-publication';
import { useUnpublishDrawing } from '../../hooks/use-unpublish-drawing';

/** Asks once more, because unpublishing breaks the link for everyone who has it. */
export function UnpublishConfirmation({ onCancel }: { onCancel: () => void }) {
	const { fileName, deck } = usePanelPublication();
	const unpublish = useUnpublishDrawing(fileName);
	if (!deck) return null;

	return (
		<DialogFooter className="items-center">
			<p className="mr-auto text-sm">
				Unpublish? The page and its link stop working, and the server deletes the public copy.
				Copies people saved stay theirs.
				{unpublish.error && (
					<span className="block text-destructive">{unpublish.error.message}</span>
				)}
			</p>
			<Button variant="outline" onClick={onCancel}>
				Keep it
			</Button>
			<Button
				variant="destructive"
				disabled={unpublish.isPending}
				onClick={() => unpublish.mutate(deck.id)}
			>
				{unpublish.isPending ? 'Unpublishing…' : 'Unpublish'}
			</Button>
		</DialogFooter>
	);
}
