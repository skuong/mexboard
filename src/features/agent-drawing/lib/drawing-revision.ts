import { getNonDeletedElements, hashElementsVersion } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import { DrawingJobFailure } from './job-failure';

/** Changes whenever an element of the drawing does. */
export function drawingRevision(elements: readonly ExcalidrawElement[]): string {
	return hashElementsVersion(getNonDeletedElements(elements)).toString(36);
}

/** Refuses the change when the drawing moved on from the revision the agent read. */
export function checkRevision(
	elements: readonly ExcalidrawElement[],
	expected: string | null | undefined,
) {
	if (!expected || expected === drawingRevision(elements)) return;
	throw new DrawingJobFailure(
		'drawingChanged',
		'The drawing changed after you read it.',
		'Read it again with `mxb drawing show` or get_drawing, then make the change on the new revision.',
	);
}
