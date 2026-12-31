import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { useEffect, useRef } from 'react';
import { openTemplateGallery } from '@/features/templates/stores/template-gallery-store';
import type { DrawingDocument } from './use-drawing-document';

export function useInitialDrawing(api: ExcalidrawImperativeAPI | null, drawing: DrawingDocument) {
	const { loadDrawing, loadSharedDeck } = drawing;
	const loadedRef = useRef(false);

	useEffect(() => {
		if (!api || loadedRef.current) return;
		loadedRef.current = true;
		const params = new URLSearchParams(window.location.hash.split('?')[1] ?? '');
		const sharedDeckId = params.get('shared_deck');
		if (sharedDeckId) void loadSharedDeck(sharedDeckId);
		else void loadDrawing(params.get('file_name'));
		if (params.has('templates')) openTemplateGallery();
	}, [api, loadDrawing, loadSharedDeck]);
}
