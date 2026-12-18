import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { openPresentationWindows } from '../../present/lib/presentation-windows';
import { setPresentationSnapshot } from '../hooks/use-presentation-host';
import { createSnapshot } from './create-snapshot';

/** Presents the drawing as it is now, from the given slide or the first. */
export async function startPresentation(
	api: ExcalidrawImperativeAPI,
	startFrameId: string | null = null,
) {
	setPresentationSnapshot(createSnapshot(api, startFrameId));
	await openPresentationWindows();
}
