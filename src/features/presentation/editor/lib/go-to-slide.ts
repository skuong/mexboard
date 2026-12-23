import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { focusSlide } from './focus-slide';

/** Makes the slide the current one and glides the camera to it. */
export function goToSlide(api: ExcalidrawImperativeAPI, frameId: string) {
	usePresentationEditorStore.getState().pickSlide(frameId);
	focusSlide(api, frameId);
}
