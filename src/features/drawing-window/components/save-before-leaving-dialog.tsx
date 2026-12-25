import { useRef } from 'react';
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
	/** The drawing's name, or null while it has none. */
	drawingName: string | null;
	error: string | null;
	onDiscard: () => void;
	onStay: () => void;
	onSave: () => void;
};

/** Asks what to do with a drawing that would be lost by closing the window or opening another. */
export function SaveBeforeLeavingDialog({
	open,
	drawingName,
	error,
	onDiscard,
	onStay,
	onSave,
}: SaveBeforeLeavingDialogProps) {
	const saveButtonRef = useRef<HTMLButtonElement>(null);

	return (
		<Dialog open={open} onOpenChange={(isOpen) => !isOpen && onStay()}>
			<DialogContent initialFocus={saveButtonRef}>
				<DialogHeader>
					<DialogTitle>Save drawing?</DialogTitle>
					<DialogDescription>
						{error
							? "The drawing couldn't be saved, so its latest changes would be lost."
							: drawingName
								? `“${drawingName}” has changes that aren't saved yet.`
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
					<Button ref={saveButtonRef} onClick={onSave}>
						Save
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
