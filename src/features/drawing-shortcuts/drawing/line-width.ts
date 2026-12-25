import { CaptureUpdateAction, newElementWith } from '@excalidraw/excalidraw';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';

/** Excalidraw's three widths, which have no keys of their own. */
export const LINE_WIDTHS = { thinLine: 1, mediumLine: 2, thickLine: 4 } as const;

/** Sets the width of what is selected and of what is drawn next. */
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
