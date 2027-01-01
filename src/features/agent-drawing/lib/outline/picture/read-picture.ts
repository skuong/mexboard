import type { SlidePoint, SlideShape } from '../layout/slide-shape';
import { type Bounds, boundsOf } from './bounds';
import { type InheritedPaint, inheritPaint, pictureStyle } from './picture-paint';
import { PictureProblem } from './picture-problem';
import { type SampledPath, samplePath } from './sampled-path';
import { SHAPE_TAGS, shapePathData } from './shape-path-data';
import {
	combine,
	keepsSidesLevel,
	readTransform,
	type SvgMatrix,
	scaleOf,
	UNCHANGED,
} from './svg-matrix';
import { readSvgTree, type SvgNode } from './svg-tree';

export type PictureShape = {
	partIds: readonly string[];
	shape: SlideShape;
	outline: readonly SlidePoint[];
};
export type Picture = { shapes: PictureShape[]; bounds: Bounds };

type Inherited = { matrix: SvgMatrix; paint: InheritedPaint; partIds: readonly string[] };

const CONTAINERS = ['svg', 'g'];
const NOTHING_TO_DRAW = ['title', 'desc', 'metadata', 'defs', 'style'];
const MOST_SHAPES = 300;
const MOST_ROUNDED_RECTANGLE = 0.25;

export const readPicture = (svg: string): Picture => pictureFrom(readSvgTree(svg));

export function pictureFrom(root: SvgNode): Picture {
	const shapes = shapesIn(root, { matrix: UNCHANGED, paint: {}, partIds: [] });
	if (shapes.length === 0) throw new PictureProblem('the picture has no shapes.');
	if (shapes.length > MOST_SHAPES) {
		throw new PictureProblem(
			`the picture has ${shapes.length} shapes. Draw it with a few large ones.`,
		);
	}
	return { shapes, bounds: boundsOf(shapes.flatMap(({ outline }) => outline)) };
}

function shapesIn(node: SvgNode, inherited: Inherited): PictureShape[] {
	const { tag, attributes, children } = node;
	if (NOTHING_TO_DRAW.includes(tag)) return [];
	const { id, transform } = attributes;
	const here: Inherited = {
		matrix: combine(inherited.matrix, readTransform(transform)),
		paint: inheritPaint(inherited.paint, node),
		partIds: id ? [...inherited.partIds, id] : inherited.partIds,
	};
	if (CONTAINERS.includes(tag)) return children.flatMap((child) => shapesIn(child, here));
	if (!SHAPE_TAGS.includes(tag)) {
		const allowed = [...SHAPE_TAGS, 'g'].join(', ');
		throw new PictureProblem(`the picture can't use <${tag}>. Use ${allowed}.`);
	}
	const style = pictureStyle(here.paint, scaleOf(here.matrix));
	return samplePath(shapePathData(node), here.matrix).map((path) => {
		const shape = { ...geometryOf(node, path, here.matrix, Boolean(style.fill)), ...style };
		return { partIds: here.partIds, shape, outline: path.points };
	});
}

function geometryOf(
	{ tag, attributes }: SvgNode,
	{ points, isClosed }: SampledPath,
	matrix: SvgMatrix,
	isFilled: boolean,
): SlideShape {
	const bounds = boundsOf(points);
	if (keepsSidesLevel(matrix)) {
		if (tag === 'circle' || tag === 'ellipse') return { kind: 'ellipse', ...bounds };
		const cornerRadius = Number.parseFloat(attributes.rx ?? attributes.ry ?? '0') * scaleOf(matrix);
		const roundness = cornerRadius / Math.min(bounds.width, bounds.height);
		if (tag === 'rect' && roundness <= MOST_ROUNDED_RECTANGLE) {
			return { kind: 'rectangle', ...bounds, cornerRadius };
		}
	}
	const [start = [0, 0]] = points;
	return { kind: 'line', points: isClosed || isFilled ? [...points, start] : points };
}
