import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { DrawnShape_Serialize, OutlineSlide_Serialize } from '@/bindings';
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
import { planFreeDrawing } from './plan-free-drawing';
import { tieArrows } from './tie-arrows';

const SEVERAL_PIECES: readonly string[] = ['picture', 'icon'];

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
	const plan = planFreeDrawing(slide, theme, canvasRuler);
	const drawnItems = plan.map((item) => ({
		...drawItem(item, placement, theme, icons),
		...item,
	}));
	const steps = clickSteps(shapes);
	const groupIdsOf = groupIdsByName();
	const elements = tieArrows(drawnItems).flatMap((pieces, index) => {
		const item = drawnItems[index];
		if (!item) return [];
		const { source, text } = item;
		const groupIds = groupIdsOf(source.group ?? undefined);
		const together = SEVERAL_PIECES.includes(source.kind) ? inOneGroup(pieces) : pieces;
		return together.map((piece, place) => {
			const grouped = { ...piece, groupIds: [...piece.groupIds, ...groupIds] };
			const finished = finish(grouped, {
				role: source.kind === 'title' ? 'title' : 'drawn',
				wordsBeforeCapitals: text?.wordsBeforeCapitals,
				icon: source.icon ?? undefined,
			});
			const keyed = withShapeId(finished, source, place);
			return { ...keyed, customData: withBuildStep(keyed, steps[index] ?? null) };
		});
	});
	return { elements, files: Object.assign({}, ...drawnItems.map(({ files }) => files)) };
}

function withShapeId(
	element: ExcalidrawElement,
	{ id }: DrawnShape_Serialize,
	place: number,
): ExcalidrawElement {
	return id ? { ...element, customData: withMorphKey(element, `${id}-${place}`) } : element;
}
