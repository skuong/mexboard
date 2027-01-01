import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles } from '@excalidraw/excalidraw/types';
import type { OutlineSlide_Serialize, SlideTheme } from '@/bindings';
import { withBuildStep } from '@/features/presentation/model/build-step';
import type { SceneRect } from '@/features/presentation/model/deck';
import type { SlideIcons } from '../icons/load-slide-icons';
import { backgroundElements } from './elements/background-element';
import { shapeElement } from './elements/shape-element';
import { textElement } from './elements/text-element';
import type { PlacedIcon } from './layout/placed-parts';
import { loadDrawingFonts } from './load-drawing-fonts';
import { mermaidDiagram } from './mermaid-diagram';
import { type OutlinePart, withOutlinePart } from './outline-part';
import { clicksPerItem } from './slide-clicks';
import { planSlide } from './slide-layout';
import { canvasRuler } from './text-ruler';
import { THEME_STYLES } from './theme/slide-themes';

export type SlideElements = {
	background: ExcalidrawElement[];
	elements: ExcalidrawElement[];
	files: BinaryFiles;
};

export async function slideElements(
	slide: OutlineSlide_Serialize,
	themeName: SlideTheme,
	frame: { id: string; rect: SceneRect },
	icons: SlideIcons,
): Promise<SlideElements> {
	const theme = THEME_STYLES[themeName];
	await loadDrawingFonts([theme.titleFont, theme.bodyFont, theme.numberFont]);
	const plan = planSlide(slide, frame.rect, themeName, canvasRuler);
	const clickToShow = slide.build === 'eachBullet' ? clicksPerItem() : () => null;

	const finish = (element: ExcalidrawElement, part: Omit<OutlinePart, 'slideKey'>) => {
		const customData = withOutlinePart(element, { slideKey: slide.key, ...part });
		const step = clickToShow(part.item);
		return {
			...element,
			frameId: frame.id,
			customData: step ? withBuildStep({ customData }, step) : customData,
		} as ExcalidrawElement;
	};

	const background = backgroundElements(frame.rect, theme);
	const shapes = plan.shapes.map(({ shape, role, item }) =>
		finish(shapeElement(shape), { role, item }),
	);
	const texts = plan.texts.map((text) =>
		finish(textElement(text), {
			role: text.role,
			item: text.item,
			wordsBeforeCapitals: text.wordsBeforeCapitals,
		}),
	);
	const drawnIcons = plan.icons.map(({ icon, area, item }: PlacedIcon) => {
		const drawn = icons.get(icon)?.drawIn(area) ?? { elements: [], files: {} };
		const elements = inOneGroup(drawn.elements);
		return {
			...drawn,
			elements: elements.map((part) => finish(part, { role: 'icon', icon, item })),
		};
	});
	const diagram =
		plan.diagramArea && slide.diagram
			? await mermaidDiagram(slide.diagram, plan.diagramArea, theme)
			: { elements: [], files: {} };
	return {
		background: background.map((element) => finish(element, { role: 'background' })),
		elements: [
			...shapes,
			...texts,
			...drawnIcons.flatMap(({ elements }) => elements),
			...inOneGroup(diagram.elements).map((element) => finish(element, { role: 'diagram' })),
		],
		files: Object.assign({}, diagram.files, ...drawnIcons.map(({ files }) => files)),
	};
}

function inOneGroup(elements: ExcalidrawElement[]): ExcalidrawElement[] {
	const groupId = crypto.randomUUID();
	return elements.map((element) => ({ ...element, groupIds: [...element.groupIds, groupId] }));
}
