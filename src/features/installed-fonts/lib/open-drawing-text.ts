import type { ExcalidrawTextElement } from '@excalidraw/excalidraw/element/types';
import { hasKhmer } from '@/features/khmer-text/line-breaks';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { fontIdsIn } from './fonts-in-drawing';

export type OpenDrawingText = {
	fontIds: number[];
	/** The first line of the text whose font is being picked. */
	selectedLine: string;
	/** Khmer is in the drawing, or is the computer's language. */
	usesKhmer: boolean;
};

export function readOpenDrawing(): OpenDrawingText {
	const { api } = usePresentationEditorStore.getState();
	const elements = api?.getSceneElements() ?? [];
	const texts = elements.filter((element) => element.type === 'text');
	return {
		fontIds: fontIdsIn(elements),
		selectedLine: texts.find(isBeingStyled)?.originalText.trim().split('\n')[0] ?? '',
		usesKhmer:
			texts.some((text) => hasKhmer(text.originalText)) ||
			navigator.languages.some((language) => language.startsWith('km')),
	};
}

function isBeingStyled({ id, containerId }: ExcalidrawTextElement): boolean {
	const appState = usePresentationEditorStore.getState().api?.getAppState();
	if (!appState) return false;
	const { editingTextElement, selectedElementIds } = appState;
	const isSelected = (elementId: string | null) =>
		elementId !== null && selectedElementIds[elementId] === true;
	return editingTextElement?.id === id || isSelected(id) || isSelected(containerId);
}
