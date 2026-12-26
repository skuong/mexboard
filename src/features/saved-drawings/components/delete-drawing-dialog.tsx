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
import { useDeleteDrawing } from '../hooks/use-drawing-actions';

type DeleteDrawingDialogProps = {
	isOpen: boolean;
	fileName: string;
	onClose: () => void;
};

export function DeleteDrawingDialog({ isOpen, fileName, onClose }: DeleteDrawingDialogProps) {
	return (
		<Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
			<DialogContent>
				<DeleteDrawingConfirmation fileName={fileName} onClose={onClose} />
			</DialogContent>
		</Dialog>
	);
}

function DeleteDrawingConfirmation({
	fileName,
	onClose,
}: Omit<DeleteDrawingDialogProps, 'isOpen'>) {
	const { mutate, isPending, error } = useDeleteDrawing(fileName);

	return (
		<>
			<DialogHeader>
				<DialogTitle>Delete drawing?</DialogTitle>
				<DialogDescription>
					"{drawingName(fileName)}" will be permanently deleted.
				</DialogDescription>
			</DialogHeader>
			{error && <p className="text-sm text-destructive">{error.message}</p>}
			<DialogFooter>
				<Button variant="outline" onClick={onClose}>
					Cancel
				</Button>
				<Button
					variant="destructive"
					disabled={isPending}
					onClick={() => mutate(undefined, { onSuccess: onClose })}
				>
					Delete
				</Button>
			</DialogFooter>
		</>
	);
}
