import { convertToExcalidrawElements } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles } from '@excalidraw/excalidraw/types';
import type { OutlineSlide_Serialize } from '@/bindings';
import { DEFAULT_BUILD_STEP, withBuildStep } from '@/features/presentation/model/build-step';
import type { SceneRect } from '@/features/presentation/model/deck';
import { loadDrawingFonts } from './load-drawing-fonts';
import { mermaidDiagram } from './mermaid-diagram';
import { type OutlinePart, withOutlinePart } from './outline-part';
import { type PlacedText, planSlide } from './slide-layout';
import { wrapLines } from './wrap-lines';

export type SlideElements = { elements: ExcalidrawElement[]; files: BinaryFiles };

/** The text and diagram an outline slide puts inside its frame. */
export async function slideElements(
	slide: OutlineSlide_Serialize,
	frameId: string,
	rect: SceneRect,
): Promise<SlideElements> {
	await loadDrawingFonts();
	const plan = planSlide(slide, rect, wrapLines);
	const texts = plan.texts.map((text, index) => textElement(text, slide, index, frameId));
	if (!plan.diagramArea || !slide.diagram) return { elements: texts, files: {} };

	const diagram = await mermaidDiagram(slide.diagram, plan.diagramArea);
	const groupId = crypto.randomUUID();
	const part: OutlinePart = { slideKey: slide.key, role: 'diagram' };
	const diagramElements = diagram.elements.map(
		(element) =>
			({
				...element,
				frameId,
				groupIds: [...element.groupIds, groupId],
				customData: withOutlinePart(element, part),
			}) as ExcalidrawElement,
	);
	return { elements: [...texts, ...diagramElements], files: diagram.files };
}

function textElement(
	text: PlacedText,
	slide: OutlineSlide_Serialize,
	index: number,
	frameId: string,
): ExcalidrawElement {
	const part: OutlinePart = { slideKey: slide.key, role: text.role };
	const clickToShow = text.role === 'bullet' && slide.build === 'eachBullet';
	const customData = clickToShow
		? withBuildStep(
				{ customData: withOutlinePart({}, part) },
				{
					...DEFAULT_BUILD_STEP,
					effect: 'fade',
					id: crypto.randomUUID(),
					order: index,
				},
			)
		: withOutlinePart({}, part);
	const [element] = convertToExcalidrawElements([
		{
			type: 'text',
			text: text.text,
			x: text.x,
			y: text.y,
			fontSize: text.fontSize,
			textAlign: text.centerIn ? 'center' : 'left',
			frameId,
			customData,
		},
	]);
	if (!element || !text.centerIn) return element as ExcalidrawElement;
	return { ...element, x: text.centerIn.x + (text.centerIn.width - element.width) / 2 };
}
