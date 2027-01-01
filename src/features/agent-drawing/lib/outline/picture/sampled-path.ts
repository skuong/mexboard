import { SVGPathData } from 'svg-pathdata';
import { linesAndCurves } from '@/features/icons/lucide/shapes/path-commands';
import type { SlidePoint } from '../layout/slide-shape';
import type { SvgMatrix } from './svg-matrix';

export type SampledPath = { points: SlidePoint[]; isClosed: boolean };

const POINTS_ON_A_CURVE = 10;

export function samplePath(pathData: string, matrix: SvgMatrix): SampledPath[] {
	const paths: SampledPath[] = [];
	const moved = new SVGPathData(pathData)
		.toAbs()
		.aToC()
		.matrix(...matrix)
		.encode();
	for (const command of linesAndCurves(moved)) {
		const path = paths.at(-1);
		if (command.type === SVGPathData.MOVE_TO) {
			paths.push({ points: [[command.x, command.y]], isClosed: false });
		} else if (command.type === SVGPathData.CLOSE_PATH) {
			if (path) path.isClosed = true;
		} else if (command.type === SVGPathData.LINE_TO) {
			path?.points.push([command.x, command.y]);
		} else {
			const from = path?.points.at(-1) ?? [0, 0];
			path?.points.push(...curvePoints(from, command));
		}
	}
	return paths.filter(({ points }) => points.length > 1);
}

type Curve = { x1: number; y1: number; x2: number; y2: number; x: number; y: number };

function curvePoints([x0, y0]: SlidePoint, { x1, y1, x2, y2, x, y }: Curve): SlidePoint[] {
	return Array.from({ length: POINTS_ON_A_CURVE }, (_, index) => {
		const t = (index + 1) / POINTS_ON_A_CURVE;
		const along = (from: number, control1: number, control2: number, to: number) =>
			(1 - t) ** 3 * from +
			3 * (1 - t) ** 2 * t * control1 +
			3 * (1 - t) * t ** 2 * control2 +
			t ** 3 * to;
		return [along(x0, x1, x2, x), along(y0, y1, y2, y)] as const;
	});
}
