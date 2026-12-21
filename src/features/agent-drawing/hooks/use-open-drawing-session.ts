import { useEffect } from 'react';
import { commands } from '@/bindings';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { useOpenDrawingStore } from '../stores/open-drawing-store';

type SessionActions = {
	hasUnsavedChanges: () => boolean;
	/** Saves the canvas under the given file name, without asking. */
	saveAs: (fileName: string) => Promise<boolean>;
};

/**
 * Lends the Draw window's drawing to agent jobs, and tells the app which
 * drawing it shows, so jobs for it come here and show at once.
 */
export function useOpenDrawingSession({ hasUnsavedChanges, saveAs }: SessionActions) {
	const fileName = usePresentationEditorStore((state) => state.drawingFileName);

	useEffect(() => {
		const setSession = useOpenDrawingStore.getState().setSession;
		setSession(fileName ? { fileName, hasUnsavedChanges, save: () => saveAs(fileName) } : null);
		void commands.reportOpenDrawing(fileName);
	}, [fileName, hasUnsavedChanges, saveAs]);

	useEffect(() => {
		return () => {
			useOpenDrawingStore.getState().setSession(null);
			void commands.reportOpenDrawing(null);
		};
	}, []);
}
