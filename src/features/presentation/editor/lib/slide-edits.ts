import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { type SlideSettings, withSlideSettings } from '../../model/slide-settings';
import { type CaptureUpdate, updateCustomData } from './update-custom-data';

export function updateSlideSettings(
	api: ExcalidrawImperativeAPI,
	frameId: string,
	changes: Partial<SlideSettings>,
	captureUpdate?: CaptureUpdate,
) {
	updateCustomData(
		api,
		(element) => element.id === frameId,
		(frame) => withSlideSettings(frame, changes),
		captureUpdate,
	);
}

/** Saves the deck order on every frame, so it no longer follows canvas position. */
export function saveSlideOrder(api: ExcalidrawImperativeAPI, frameIds: readonly string[]) {
	const orderById = new Map(frameIds.map((id, order) => [id, order]));
	updateCustomData(
		api,
		(element) => orderById.has(element.id),
		(frame) => withSlideSettings(frame, { order: orderById.get(frame.id) ?? null }),
	);
}
