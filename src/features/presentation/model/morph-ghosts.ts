import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { DeckSlide, SceneRect } from './deck';
import { planMorphs } from './morph-pairs';

/** Where a shape was on the slide before, laid over this slide, and where it ends up. */
export type MorphGhost = { from: SceneRect; to: SceneRect };

/** The shapes that move or resize as the slide arrives by Morph, for drawing over it while editing. */
export function morphGhosts(
	elements: readonly ExcalidrawElement[],
	slides: readonly DeckSlide[],
	frameId: string,
): MorphGhost[] {
	const playing = slides.filter((slide) => !slide.settings.hidden);
	const index = playing.findIndex((slide) => slide.frameId === frameId);
	const slide = playing[index];
	const before = playing[index - 1];
	if (!slide || !before) return [];
	const byId = new Map(elements.map((element) => [element.id, element]));
	const pairs = planMorphs(elements, playing)[frameId] ?? [];
	return pairs.flatMap(({ fromId, toId }) => {
		const from = byId.get(fromId);
		const to = byId.get(toId);
		if (!from || !to) return [];
		const ghost = { from: placeOnSlide(boundsOf(from), before.rect, slide.rect), to: boundsOf(to) };
		return staysPut(ghost) ? [] : [ghost];
	});
}

/** Shapes that keep their place and size need no arrow. */
const staysPut = ({ from, to }: MorphGhost) =>
	[from.x - to.x, from.y - to.y, from.width - to.width, from.height - to.height].every(
		(difference) => Math.abs(difference) < 1,
	);

const boundsOf = ({ x, y, width, height }: ExcalidrawElement): SceneRect => ({
	x,
	y,
	width,
	height,
});

/** Moves a rectangle from one frame to the same place in another, scaled to the other's size. */
export function placeOnSlide(rect: SceneRect, fromFrame: SceneRect, toFrame: SceneRect): SceneRect {
	const scaleX = toFrame.width / fromFrame.width;
	const scaleY = toFrame.height / fromFrame.height;
	return {
		x: toFrame.x + (rect.x - fromFrame.x) * scaleX,
		y: toFrame.y + (rect.y - fromFrame.y) * scaleY,
		width: rect.width * scaleX,
		height: rect.height * scaleY,
	};
}
