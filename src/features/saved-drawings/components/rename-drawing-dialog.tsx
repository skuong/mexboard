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
import { Input } from '@/components/ui/input';
import { drawingName } from '@/features/drawing-files/lib/drawing-name';
import { useRenameDrawing } from '../hooks/use-drawing-actions';

type RenameDrawingDialogProps = {
	isOpen: boolean;
	fileName: string;
	onClose: () => void;
};

export function RenameDrawingDialog({ isOpen, fileName, onClose }: RenameDrawingDialogProps) {
	return (
		<Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
			<DialogContent>
				<RenameDrawingForm fileName={fileName} onClose={onClose} />
			</DialogContent>
		</Dialog>
	);
}

function RenameDrawingForm({ fileName, onClose }: Omit<RenameDrawingDialogProps, 'isOpen'>) {
	const currentName = drawingName(fileName);
	const [newName, setNewName] = useState(currentName);
	const { mutate, isPending, error } = useRenameDrawing(fileName);

	const rename = () => {
		if (!isPending) mutate(newName, { onSuccess: onClose });
	};

	return (
		<>
			<DialogHeader>
				<DialogTitle>Rename drawing</DialogTitle>
				<DialogDescription>Enter a new name for "{currentName}".</DialogDescription>
			</DialogHeader>
			<Input
				autoFocus
				value={newName}
				aria-label="Drawing name"
				onChange={(event) => setNewName(event.target.value)}
				onKeyDown={(event) => {
					if (event.key === 'Enter') rename();
				}}
			/>
			{error && <p className="text-sm text-destructive">{error.message}</p>}
			<DialogFooter>
				<Button variant="outline" onClick={onClose}>
					Cancel
				</Button>
				<Button disabled={isPending || !newName.trim()} onClick={rename}>
					Rename
				</Button>
			</DialogFooter>
		</>
	);
}
