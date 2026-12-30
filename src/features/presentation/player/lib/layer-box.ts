import type { SceneRect } from '../../model/deck';

/** A browser draws nothing in a box without a width or height, so a straight line gets this much. */
const THINNEST_SIDE = 1;

type Bounds = readonly [minX: number, minY: number, maxX: number, maxY: number];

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

export function boxAround([minX, minY, maxX, maxY]: Bounds): SceneRect {
	return {
		x: minX,
		y: minY,
		width: Math.max(maxX - minX, THINNEST_SIDE),
		height: Math.max(maxY - minY, THINNEST_SIDE),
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

const canScale = (from: number, to: number) => from > THINNEST_SIDE && to > THINNEST_SIDE;

/**
 * The box to draw a picture in when it moves from one box to another. Browsers
 * draw a moving picture once and then stretch it, which turns a small dot into
 * a blurry square, so it's drawn at the larger size and only ever shrinks.
 */
export function sharpBox(start: SceneRect, end: SceneRect): SceneRect {
	const side = (from: number, to: number) => (canScale(from, to) ? Math.max(from, to) : from);
	return {
		...start,
		width: side(start.width, end.width),
		height: side(start.height, end.height),
	};
}

/**
 * The CSS transform that moves a box placed at `start` onto `end`, with the
 * transform origin at its top-left corner. A side too thin to measure, such
 * as the height of a straight line, keeps its size.
 */
export function transformBetween(start: SceneRect, end: SceneRect): string {
	const scale = (from: number, to: number) => (canScale(from, to) ? to / from : 1);
	const dx = end.x - start.x;
	const dy = end.y - start.y;
	return `translate(${dx}px, ${dy}px) scale(${scale(start.width, end.width)}, ${scale(start.height, end.height)})`;
}
