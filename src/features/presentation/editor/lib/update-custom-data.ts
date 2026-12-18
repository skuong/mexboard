import { CaptureUpdateAction, newElementWith } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';

export type CaptureUpdate = (typeof CaptureUpdateAction)[keyof typeof CaptureUpdateAction];

/**
 * Rewrites the `customData` of some elements as one change, so undo
 * takes it back in one step.
 */
export function updateCustomData(
	api: ExcalidrawImperativeAPI,
	shouldUpdate: (element: ExcalidrawElement) => boolean,
	nextCustomData: (element: ExcalidrawElement) => Record<string, unknown>,
	captureUpdate: CaptureUpdate = CaptureUpdateAction.IMMEDIATELY,
) {
	const elements = api
		.getSceneElementsIncludingDeleted()
		.map((element) =>
			shouldUpdate(element)
				? newElementWith(element, { customData: nextCustomData(element) })
				: element,
		);
	api.updateScene({ elements, captureUpdate });
}
