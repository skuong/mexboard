import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { OutlineSlide_Serialize } from '@/bindings';
import { withBuildStep } from '@/features/presentation/model/build-step';
import type { SceneRect } from '@/features/presentation/model/deck';
import { withMorphKey } from '@/features/presentation/model/morph-key';
import type { SlideIcons } from '../../icons/load-slide-icons';
import { placementOn } from '../layout/place-on-frame';
import { loadDrawingFonts } from '../load-drawing-fonts';
import { type FinishPiece, groupIdsByName, inOneGroup } from '../slide-piece';
import { canvasRuler } from '../text-ruler';
import type { ThemeStyle } from '../theme/slide-themes';
import { clickSteps } from './click-steps';
import { type DrawnItem, drawItem } from './draw-item';
import { type FreeItem, planFreeDrawing } from './plan-free-drawing';
import { tieArrows } from './tie-arrows';

const KINDS_MADE_OF_SEVERAL_ELEMENTS: readonly string[] = ['picture', 'icon'];

export async function drawFreeShapes(
	slide: OutlineSlide_Serialize,
	frameRect: SceneRect,
	theme: ThemeStyle,
	icons: SlideIcons,
	finish: FinishPiece,
): Promise<DrawnItem> {
	const { shapes = [] } = slide;
	await loadDrawingFonts(shapes.flatMap(({ font }) => font ?? []));
	const placement = placementOn(frameRect);
	const drawnItems = planFreeDrawing(slide, theme, canvasRuler).map((item) => ({
		...item,
		...drawItem(item, placement, theme, icons),
	}));
	const tiedElements = tieArrows(drawnItems);
	const steps = clickSteps(shapes);
	const groupIdsOf = groupIdsByName();
	const elements = drawnItems.flatMap((item, index) => {
		const groupIds = groupIdsOf(item.source.group ?? undefined);
		const finishedElements = finishItem(item, tiedElements[index] ?? [], groupIds, finish);
		return finishedElements.map((element) => ({
			...element,
			customData: withBuildStep(element, steps[index] ?? null),
		}));
	});
	return { elements, files: Object.assign({}, ...drawnItems.map(({ files }) => files)) };
}

function finishItem(
	{ source, text }: FreeItem,
	elements: readonly ExcalidrawElement[],
	groupIds: readonly string[],
	finish: FinishPiece,
): ExcalidrawElement[] {
	const { id, kind, icon } = source;
	const hasSeveralElements = KINDS_MADE_OF_SEVERAL_ELEMENTS.includes(kind);
	const grouped = hasSeveralElements ? inOneGroup(elements) : elements;
	return grouped.map((element, place) => {
		const finished = finish(
			{ ...element, groupIds: [...element.groupIds, ...groupIds] },
			{
				role: kind === 'title' ? 'title' : 'drawn',
				wordsBeforeCapitals: text?.wordsBeforeCapitals,
				icon: icon ?? undefined,
			},
		);
		return id ? { ...finished, customData: withMorphKey(finished, `${id}-${place}`) } : finished;
	});
}
