import { useEffect } from 'react';
import { commands } from '@/bindings';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { useOpenDrawingStore } from '../stores/open-drawing-store';

type SessionActions = {
	hasUnsavedChanges: () => boolean;
	saveAs: (fileName: string) => Promise<boolean>;
};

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
