import { outlinePath, roundedRectanglePath } from '@/features/icons/lucide/shapes/outline-path';
import type { SvgNode } from './svg-tree';

export const SHAPE_TAGS = ['rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'path'];

export function shapePathData({ tag, attributes }: SvgNode): string {
	const read = (name: string) => Number.parseFloat(attributes[name] ?? '') || 0;
	if (tag === 'rect') {
		const [x, y, width, height] = [read('x'), read('y'), read('width'), read('height')];
		const radius = read('rx') || read('ry');
		if (radius > 0) return `${roundedRectanglePath(x, y, width, height, radius)}Z`;
		const [right, bottom] = [x + width, y + height];
		return `M${x} ${y}L${right} ${y}L${right} ${bottom}L${x} ${bottom}Z`;
	}
	if (tag === 'circle' || tag === 'ellipse') {
		const radiusX = tag === 'circle' ? read('r') : read('rx');
		const radiusY = tag === 'circle' ? read('r') : read('ry');
		return ellipsePath(read('cx'), read('cy'), radiusX, radiusY);
	}
	return outlinePath(tag, attributes);
}

function ellipsePath(centerX: number, centerY: number, radiusX: number, radiusY: number): string {
	const halfTurnTo = (x: number) => `A${radiusX} ${radiusY} 0 0 1 ${x} ${centerY}`;
	const [left, right] = [centerX - radiusX, centerX + radiusX];
	return `M${left} ${centerY}${halfTurnTo(right)}${halfTurnTo(left)}Z`;
}
