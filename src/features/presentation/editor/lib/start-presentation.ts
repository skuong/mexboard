import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import {
	openPresentationWindows,
	openRehearsalWindow,
} from '../../present/lib/presentation-windows';
import { setPresentationSnapshot } from '../hooks/use-presentation-host';
import { createSnapshot } from './create-snapshot';

export async function startPresentation(
	api: ExcalidrawImperativeAPI,
	startFrameId: string | null = null,
) {
	setPresentationSnapshot(createSnapshot(api, startFrameId));
	await openPresentationWindows();
}

export async function startRehearsal(api: ExcalidrawImperativeAPI) {
	setPresentationSnapshot({ ...createSnapshot(api, null), rehearsing: true });
	await openRehearsalWindow();
}
