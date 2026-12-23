import { useState } from 'react';
import type { LeaveGuard } from '../hooks/use-leave-guard';
import { timestampDrawingName } from '../lib/drawing-file-name';
import { useDrawingWindowStore } from '../stores/drawing-window-store';
import { DrawingNameDialog } from './drawing-name-dialog';

type NameDrawingDialogProps = {
	/** A close or an open that waits on this name goes on once the drawing is saved. */
	leaveGuard: LeaveGuard;
	onClose: () => void;
};

/** Names an unnamed drawing and saves it, so it saves itself from then on. */
export function NameDrawingDialog({ leaveGuard, onClose }: NameDrawingDialogProps) {
	const nameDrawing = useDrawingWindowStore((state) => state.actions?.nameDrawing);
	const [initialName] = useState(timestampDrawingName);

	const confirm = async (name: string) => {
		if (!nameDrawing) return "Couldn't save the drawing.";
		const problem = await nameDrawing(name);
		if (!problem && leaveGuard.hasPendingDeparture()) await leaveGuard.leave();
		return problem;
	};

	const close = () => {
		onClose();
		if (leaveGuard.hasPendingDeparture()) leaveGuard.showSavePrompt();
	};

	return (
		<DrawingNameDialog
			title="Name drawing"
			description="Once it has a name, it saves to Drawings as you go."
			initialName={initialName}
			confirmLabel="Save"
			onConfirm={confirm}
			onClose={close}
		/>
	);
}
