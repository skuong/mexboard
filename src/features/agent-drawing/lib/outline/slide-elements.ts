import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles } from '@excalidraw/excalidraw/types';
import type { OutlineSlide_Serialize, SlideTheme } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import type { SlideIcons } from '../icons/load-slide-icons';
import { backgroundElements } from './elements/background-element';
import { shapeElement } from './elements/shape-element';
import { textElement } from './elements/text-element';
import { drawFreeShapes } from './free-drawing/draw-free-shapes';
import { loadDrawingFonts } from './load-drawing-fonts';
import { mermaidDiagram } from './mermaid-diagram';
import { planSlide } from './slide-layout';
import { groupIdsByName, inOneGroup, pieceFinisher } from './slide-piece';
import { canvasRuler } from './text-ruler';
import { THEME_STYLES } from './theme/slide-themes';

export type SlideElements = {
	background: ExcalidrawElement[];
	elements: ExcalidrawElement[];
	files: BinaryFiles;
};

const NOTHING_DRAWN = { elements: [], files: {} };

export async function slideElements(
	slide: OutlineSlide_Serialize,
	themeName: SlideTheme,
	frame: { id: string; rect: SceneRect },
	icons: SlideIcons,
): Promise<SlideElements> {
	const theme = THEME_STYLES[themeName];
	await loadDrawingFonts([theme.titleFont, theme.bodyFont, theme.numberFont]);
	const plan = planSlide(slide, frame.rect, themeName, canvasRuler);
	const finish = pieceFinisher(slide, frame.id);
	const groupIdsOf = groupIdsByName();

	const background = backgroundElements(frame.rect, theme);
	const shapes = plan.shapes.map((placed) => {
		const { role, item, group, shape } = placed;
		return finish({ ...shapeElement(shape), groupIds: groupIdsOf(group) }, { role, item }, placed);
	});
	const texts = plan.texts.map((placed) => {
		const { role, item, group, wordsBeforeCapitals } = placed;
		const element = { ...textElement(placed), groupIds: groupIdsOf(group) };
		return finish(element, { role, item, wordsBeforeCapitals }, placed);
	});
	const drawnIcons = plan.icons.map(({ icon, area, item }) => {
		const { elements, files } = icons.get(icon)?.drawIn(area) ?? NOTHING_DRAWN;
		const finished = inOneGroup(elements).map((part) => finish(part, { role: 'icon', icon, item }));
		return { elements: finished, files };
	});
	const diagram =
		plan.diagramArea && slide.diagram
			? await mermaidDiagram(slide.diagram, plan.diagramArea, theme)
			: NOTHING_DRAWN;
	const freeDrawing = await drawFreeShapes(slide, frame.rect, theme, icons, finish);
	return {
		background: background.map((element) => finish(element, { role: 'background' })),
		elements: [
			...shapes,
			...texts,
			...drawnIcons.flatMap(({ elements }) => elements),
			...inOneGroup(diagram.elements).map((element) => finish(element, { role: 'diagram' })),
			...freeDrawing.elements,
		],
		files: Object.assign(
			{},
			diagram.files,
			freeDrawing.files,
			...drawnIcons.map(({ files }) => files),
		),
	};
}
