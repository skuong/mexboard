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

type DrawingNameDialogProps = {
	title: string;
	description: string;
	initialName: string;
	confirmLabel: string;
	/** Resolves with why the name can't be used, or null once it is done. */
	onConfirm: (name: string) => Promise<string | null>;
	onClose: () => void;
};

/** Asks for a drawing name, for renaming or saving a copy. */
export function DrawingNameDialog({
	title,
	description,
	initialName,
	confirmLabel,
	onConfirm,
	onClose,
}: DrawingNameDialogProps) {
	const [name, setName] = useState(initialName);
	const [problem, setProblem] = useState<string | null>(null);
	const [busy, setBusy] = useState(false);

	const confirm = async () => {
		if (busy) return;
		setBusy(true);
		const reason = await onConfirm(name);
		setBusy(false);
		if (reason) setProblem(reason);
		else onClose();
	};

	return (
		<Dialog open onOpenChange={(open) => !open && onClose()}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{title}</DialogTitle>
					<DialogDescription>{description}</DialogDescription>
				</DialogHeader>
				<Input
					autoFocus
					value={name}
					onChange={(event) => {
						setName(event.target.value);
						setProblem(null);
					}}
					onKeyDown={(event) => {
						if (event.key === 'Enter') void confirm();
					}}
				/>
				{problem && <p className="text-sm text-destructive">{problem}</p>}
				<DialogFooter>
					<Button variant="outline" onClick={onClose}>
						Cancel
					</Button>
					<Button disabled={busy} onClick={() => void confirm()}>
						{confirmLabel}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
