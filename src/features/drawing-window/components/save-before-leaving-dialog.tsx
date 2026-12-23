import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';

type SaveBeforeLeavingDialogProps = {
	open: boolean;
	error: string | null;
	onDiscard: () => void;
	onStay: () => void;
	onSave: () => void;
};

/** Asks what to do with a drawing that would be lost by closing the window or opening another. */
export function SaveBeforeLeavingDialog({
	open,
	error,
	onDiscard,
	onStay,
	onSave,
}: SaveBeforeLeavingDialogProps) {
	return (
		<Dialog open={open} onOpenChange={(isOpen) => !isOpen && onStay()}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Save drawing?</DialogTitle>
					<DialogDescription>
						{error
							? "The drawing couldn't be saved, so its latest changes would be lost."
							: "This drawing has no name yet, so it hasn't been saved."}
					</DialogDescription>
				</DialogHeader>
				{error && <p className="text-sm text-destructive">{error}</p>}
				<DialogFooter>
					<Button variant="ghost" onClick={onDiscard}>
						Discard
					</Button>
					<Button variant="outline" onClick={onStay}>
						Cancel
					</Button>
					<Button onClick={onSave}>Save</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
