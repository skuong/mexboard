import { useEffect } from 'react';
import { toDrawingFileName } from '../lib/drawing-file-name';
import { newFileNameProblem } from '../lib/drawing-files';
import { useDrawingWindowStore } from '../stores/drawing-window-store';
import type { DrawingDocument } from './use-drawing-document';
import type { LeaveGuard } from './use-leave-guard';

type ActionsOptions = {
	drawing: DrawingDocument;
	leaveGuard: LeaveGuard;
	save: () => void;
	askForName: () => void;
};

/** Lets the menu, name chip and start card act on the drawing without props passed down. */
export function useDrawingWindowActions({ drawing, leaveGuard, save, askForName }: ActionsOptions) {
	const { saveAs } = drawing;
	const { requestDeparture } = leaveGuard;

	useEffect(() => {
		const nameDrawing = async (name: string) => {
			const problem = await newFileNameProblem(name);
			if (problem) return problem;
			const saved = await saveAs(toDrawingFileName(name) ?? name);
			return saved ? null : "Couldn't save the drawing.";
		};
		const openDrawing = (fileName: string | null) =>
			void requestDeparture({ type: 'open', fileName });
		useDrawingWindowStore.getState().setActions({ openDrawing, nameDrawing, save, askForName });
		return () => useDrawingWindowStore.getState().setActions(null);
	}, [askForName, requestDeparture, save, saveAs]);
}
