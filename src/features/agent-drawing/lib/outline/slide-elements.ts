import { convertToExcalidrawElements } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles } from '@excalidraw/excalidraw/types';
import type { OutlineSlide_Serialize } from '@/bindings';
import { DEFAULT_BUILD_STEP, withBuildStep } from '@/features/presentation/model/build-step';
import type { SceneRect } from '@/features/presentation/model/deck';
import type { SlideIcons } from '../icons/load-slide-icons';
import type { DrawnIcon } from '../icons/slide-icon';
import type { PlacedIcon, PlacedText } from './layout/placed-parts';
import { loadDrawingFonts } from './load-drawing-fonts';
import { mermaidDiagram } from './mermaid-diagram';
import { type OutlinePart, withOutlinePart } from './outline-part';
import { planSlide } from './slide-layout';
import { wrapLines } from './wrap-lines';

export type SlideElements = { elements: ExcalidrawElement[]; files: BinaryFiles };

export async function slideElements(
	slide: OutlineSlide_Serialize,
	frame: { id: string; rect: SceneRect },
	icons: SlideIcons,
): Promise<SlideElements> {
	await loadDrawingFonts();
	const plan = planSlide(slide, frame.rect, wrapLines);
	const slideKey = slide.key;
	const stepIds = new Map<number, string>();

	const finish = (element: ExcalidrawElement, part: Omit<OutlinePart, 'slideKey'>) => {
		const customData = withOutlinePart(element, { slideKey, ...part });
		const step = slide.build === 'eachBullet' ? clickToShow(part.item, stepIds) : null;
		return {
			...element,
			frameId: frame.id,
			customData: step ? withBuildStep({ customData }, step) : customData,
		} as ExcalidrawElement;
	};
	const drawText = (text: PlacedText) =>
		finish(textElement(text), { role: text.role, item: text.item });
	const drawIcon = ({ icon, area, item }: PlacedIcon): DrawnIcon => {
		const drawn = icons.get(icon)?.drawIn(area) ?? { elements: [], files: {} };
		const elements = inOneGroup(drawn.elements);
		return {
			...drawn,
			elements: elements.map((part) => finish(part, { role: 'icon', icon, item })),
		};
	};

	const texts = plan.texts.map(drawText);
	const drawnIcons = plan.icons.map(drawIcon);
	const diagram =
		plan.diagramArea && slide.diagram
			? await mermaidDiagram(slide.diagram, plan.diagramArea)
			: { elements: [], files: {} };
	return {
		elements: [
			...texts,
			...drawnIcons.flatMap(({ elements }) => elements),
			...inOneGroup(diagram.elements).map((element) => finish(element, { role: 'diagram' })),
		],
		files: Object.assign({}, diagram.files, ...drawnIcons.map(({ files }) => files)),
	};
}

/** The bullet or card's own click, shared by its text and its icon. */
function clickToShow(item: number | undefined, stepIds: Map<number, string>) {
	if (item === undefined) return null;
	const id = stepIds.get(item) ?? crypto.randomUUID();
	stepIds.set(item, id);
	return { ...DEFAULT_BUILD_STEP, effect: 'fade' as const, id, order: item };
}

function inOneGroup(elements: ExcalidrawElement[]): ExcalidrawElement[] {
	const groupId = crypto.randomUUID();
	return elements.map((element) => ({ ...element, groupIds: [...element.groupIds, groupId] }));
}

function textElement({ text, x, y, fontSize, centerIn }: PlacedText): ExcalidrawElement {
	const [element] = convertToExcalidrawElements([
		{ type: 'text', text, x, y, fontSize, textAlign: centerIn ? 'center' : 'left' },
	]);
	if (!element || !centerIn) return element as ExcalidrawElement;
	return { ...element, x: centerIn.x + (centerIn.width - element.width) / 2 };
}
