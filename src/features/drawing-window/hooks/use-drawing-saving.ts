import { getNonDeletedElements, hashElementsVersion } from '@excalidraw/excalidraw';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { useCallback, useRef, useState } from 'react';
import type { DrawingContent } from '@/features/drawing-files/lib/serialize-drawing';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { useSharedDeckViewStore } from '@/features/shared-decks/stores/shared-deck-view-store';
import {
	drawingOnCanvas,
	errorMessage,
	writeDrawingWithoutPreview,
	writeDrawingWithPreview,
} from '../lib/drawing-files';
import { type SaveStatus, useDrawingWindowStore } from '../stores/drawing-window-store';

const currentFileName = () => usePresentationEditorStore.getState().drawingFileName;
const setSaveStatus = (status: SaveStatus) =>
	useDrawingWindowStore.getState().setSaveStatus(status);

const drawingVersion = ({ elements, settings }: DrawingContent) =>
	`${hashElementsVersion(elements)}:${settings.keepsColors}`;

export function useDrawingSaving(api: ExcalidrawImperativeAPI | null) {
	const savedVersionRef = useRef<string | null>(null);
	const previewOutdatedRef = useRef(false);
	const [error, setError] = useState<string | null>(null);

	const markClean = useCallback(
		(fileName: string | null, content?: DrawingContent) => {
			const saved = content ?? (api && drawingOnCanvas(api));
			usePresentationEditorStore.getState().setDrawingFileName(fileName);
			savedVersionRef.current = saved ? drawingVersion(saved) : null;
			previewOutdatedRef.current = false;
			setSaveStatus(fileName ? 'saved' : 'unnamed');
		},
		[api],
	);

	const isDirty = useCallback(() => {
		const isReadOnly = useSharedDeckViewStore.getState().openedDeck !== null;
		if (!api || isReadOnly) return false;
		const drawing = drawingOnCanvas(api);
		if (currentFileName() === null) return getNonDeletedElements(drawing.elements).length > 0;
		return drawingVersion(drawing) !== savedVersionRef.current;
	}, [api]);

	const hasUnsavedEdits = useCallback(() => currentFileName() !== null && isDirty(), [isDirty]);

	const isPreviewOutdated = useCallback(
		() => currentFileName() !== null && previewOutdatedRef.current,
		[],
	);

	const save = useCallback(
		async (fileName: string | null, { withPreview }: { withPreview: boolean }) => {
			if (!api || !fileName) return false;
			setSaveStatus('saving');
			try {
				const write = withPreview ? writeDrawingWithPreview : writeDrawingWithoutPreview;
				markClean(fileName, await write(api, fileName));
				previewOutdatedRef.current = !withPreview;
				if (isDirty()) setSaveStatus('edited');
				setError(null);
				return true;
			} catch (saveError) {
				setSaveStatus('failed');
				setError(errorMessage(saveError));
				return false;
			}
		},
		[api, isDirty, markClean],
	);

	const saveAs = useCallback((fileName: string) => save(fileName, { withPreview: true }), [save]);

	const saveUnderCurrentName = useCallback(
		() => save(currentFileName(), { withPreview: true }),
		[save],
	);

	const saveWithoutPreview = useCallback(
		() => save(currentFileName(), { withPreview: false }),
		[save],
	);

	return {
		error,
		setError,
		markClean,
		isDirty,
		hasUnsavedEdits,
		isPreviewOutdated,
		saveAs,
		saveUnderCurrentName,
		saveWithoutPreview,
	};
}
