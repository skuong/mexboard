import { convertToExcalidrawElements, getCommonBounds } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles } from '@excalidraw/excalidraw/types';
import type { SceneRect } from '@/features/presentation/model/deck';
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
	return { elements: fitInto(elements, area), files: parsed.files ?? {} };
}

function fitInto(elements: ExcalidrawElement[], area: SceneRect): ExcalidrawElement[] {
	if (elements.length === 0) return elements;
	const [minX, minY, maxX, maxY] = getCommonBounds(elements);
	const width = Math.max(maxX - minX, 1);
	const height = Math.max(maxY - minY, 1);
	const scale = Math.min(MAX_SCALE, area.width / width, area.height / height);
	const left = area.x + (area.width - width * scale) / 2;
	const top = area.y + (area.height - height * scale) / 2;
	return elements.map((element) => {
		const moved = {
			...element,
			x: left + (element.x - minX) * scale,
			y: top + (element.y - minY) * scale,
			width: element.width * scale,
			height: element.height * scale,
		};
		if ('points' in element) {
			Object.assign(moved, { points: element.points.map(([x, y]) => [x * scale, y * scale]) });
		}
		if (element.type === 'text') Object.assign(moved, { fontSize: element.fontSize * scale });
		return moved as ExcalidrawElement;
	});
}
