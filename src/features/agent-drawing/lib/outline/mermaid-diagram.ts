import { convertToExcalidrawElements } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles } from '@excalidraw/excalidraw/types';
import type { SceneRect } from '@/features/presentation/model/deck';
import { fitInto } from '../elements/fit-into';
import { DrawingJobFailure } from '../job-failure';

/** Small diagrams grow to fill the slide, but not so far that text looks huge. */
const MAX_SCALE = 2;

export type DiagramElements = { elements: ExcalidrawElement[]; files: BinaryFiles };

/**
 * Turns Mermaid into editable Excalidraw shapes, scaled to fit the area and
 * centered in it. Diagram types Excalidraw can't draw as shapes become a picture.
 */
export async function mermaidDiagram(source: string, area: SceneRect): Promise<DiagramElements> {
	// Mermaid is large, so it loads only when an agent draws a diagram.
	const { parseMermaidToExcalidraw } = await import('@excalidraw/mermaid-to-excalidraw');
	let parsed: Awaited<ReturnType<typeof parseMermaidToExcalidraw>>;
	try {
		parsed = await parseMermaidToExcalidraw(source, { themeVariables: { fontSize: '25px' } });
	} catch (error) {
		throw new DrawingJobFailure(
			'diagramNotUnderstood',
			`The diagram isn't valid Mermaid: ${error instanceof Error ? error.message : String(error)}`,
			'Fix the Mermaid source, such as "flowchart LR\\n  A[Start] --> B[End]", and apply the outline again.',
		);
	}
	const elements = convertToExcalidrawElements(parsed.elements, { regenerateIds: true });
	return { elements: fitInto(elements, area, MAX_SCALE), files: parsed.files ?? {} };
}
