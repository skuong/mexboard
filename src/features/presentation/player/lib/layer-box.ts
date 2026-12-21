import type { SceneRect } from '../../model/deck';

/** A layer on the stage and what a transition needs to know about it. */
export type LayerBox = {
	node: HTMLElement;
	/** Where the layer sits, in scene coordinates. */
	rect: SceneRect;
	opacity: number;
	morphId: string | null;
};

/** Reads a layer's place from its own style, which is in scene units, unrounded. */
export function layerBox(node: HTMLElement): LayerBox {
	const read = (value: string) => Number.parseFloat(value) || 0;
	return {
		node,
		rect: {
			x: read(node.style.left),
			y: read(node.style.top),
			width: read(node.style.width),
			height: read(node.style.height),
		},
		opacity: node.style.opacity === '' ? 1 : Number(node.style.opacity),
		morphId: node.dataset.morphId ?? null,
	};
}

export function placeBox(node: HTMLElement, rect: SceneRect) {
	Object.assign(node.style, {
		position: 'absolute',
		left: `${rect.x}px`,
		top: `${rect.y}px`,
		width: `${rect.width}px`,
		height: `${rect.height}px`,
	});
}

/** Where `rect` lands when slide `from` is laid exactly over slide `to`. */
export function mapRect(rect: SceneRect, from: SceneRect, to: SceneRect): SceneRect {
	const scaleX = to.width / from.width;
	const scaleY = to.height / from.height;
	return {
		x: to.x + (rect.x - from.x) * scaleX,
		y: to.y + (rect.y - from.y) * scaleY,
		width: rect.width * scaleX,
		height: rect.height * scaleY,
	};
}

/**
 * The CSS transform that moves a box placed at `start` onto `end`, with the
 * transform origin at its top-left corner. A side too thin to measure, such
 * as the height of a straight line, keeps its size.
 */
export function transformBetween(start: SceneRect, end: SceneRect): string {
	const scale = (from: number, to: number) => (from > 0.5 && to > 0.5 ? to / from : 1);
	const dx = end.x - start.x;
	const dy = end.y - start.y;
	return `translate(${dx}px, ${dy}px) scale(${scale(start.width, end.width)}, ${scale(start.height, end.height)})`;
}
