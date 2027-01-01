import { CaptureUpdateAction, newElementWith } from '@excalidraw/excalidraw';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';

export const LINE_WIDTHS = { thinLine: 1, mediumLine: 2, thickLine: 4 } as const;

export function setLineWidth(api: ExcalidrawImperativeAPI, strokeWidth: number) {
	const { selectedElementIds } = api.getAppState();
	api.updateScene({
		elements: api
			.getSceneElementsIncludingDeleted()
			.map((element) =>
				selectedElementIds[element.id] ? newElementWith(element, { strokeWidth }) : element,
			),
		appState: { currentItemStrokeWidth: strokeWidth },
		captureUpdate: CaptureUpdateAction.IMMEDIATELY,
	});
}
