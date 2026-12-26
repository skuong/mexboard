import { type ReactNode, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { toErrorMessage } from '@/features/sync-encryption/lib/to-error-message';

type ConfirmDialogProps = {
	isOpen: boolean;
	onClose: () => void;
	title: string;
	description: string;
	confirmLabel: string;
	/** Runs the change. A thrown error is shown in the dialog, which stays open. */
	onConfirm: () => Promise<void>;
	/** Choices that go with the change, shown under the description. */
	children?: ReactNode;
};

/** Asks before a change that can't be undone, such as resetting the key or clearing history. */
export function ConfirmDialog({
	isOpen,
	onClose,
	title,
	description,
	confirmLabel,
	onConfirm,
	children,
}: ConfirmDialogProps) {
	const [isWorking, setIsWorking] = useState(false);
	const [problem, setProblem] = useState<string | null>(null);

	const confirm = async () => {
		setIsWorking(true);
		setProblem(null);
		try {
			await onConfirm();
			onClose();
		} catch (error) {
			setProblem(toErrorMessage(error));
		} finally {
			setIsWorking(false);
		}
	};

	return (
		<Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{title}</DialogTitle>
					<DialogDescription>{description}</DialogDescription>
				</DialogHeader>
				{children}
				{problem && <p className="text-sm text-destructive">{problem}</p>}
				<DialogFooter>
					<Button variant="outline" onClick={onClose}>
						Cancel
					</Button>
					<Button variant="destructive" disabled={isWorking} onClick={() => void confirm()}>
						{confirmLabel}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
