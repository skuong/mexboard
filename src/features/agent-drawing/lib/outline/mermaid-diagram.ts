import { convertToExcalidrawElements } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles } from '@excalidraw/excalidraw/types';
import type { SceneRect } from '@/features/presentation/model/deck';
import { fitInto } from '../elements/fit-into';
import { DrawingJobFailure } from '../job-failure';
import { diagramInTheme } from './diagram-in-theme';
import { DEFAULT_THEME, THEME_STYLES, type ThemeStyle } from './theme/slide-themes';

const MAX_SCALE = 2;

export type DiagramElements = { elements: ExcalidrawElement[]; files: BinaryFiles };

export async function mermaidDiagram(
	source: string,
	area: SceneRect,
	theme: ThemeStyle = THEME_STYLES[DEFAULT_THEME],
): Promise<DiagramElements> {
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
	const elements = convertToExcalidrawElements(diagramInTheme(parsed.elements, theme), {
		regenerateIds: true,
	});
	return { elements: fitInto(elements, area, MAX_SCALE), files: parsed.files ?? {} };
}
