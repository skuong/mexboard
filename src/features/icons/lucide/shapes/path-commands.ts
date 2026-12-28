import { SVGPathData } from 'svg-pathdata';

type PathCommand = SVGPathData['commands'][number];
type LineOrCurve = Extract<
	PathCommand,
	{
		type:
			| typeof SVGPathData.MOVE_TO
			| typeof SVGPathData.LINE_TO
			| typeof SVGPathData.CURVE_TO
			| typeof SVGPathData.CLOSE_PATH;
	}
>;

/** The path in absolute points, with its arcs and other shorthands written as cubic curves. */
export function linesAndCurves(pathData: string): LineOrCurve[] {
	const path = new SVGPathData(pathData).toAbs().normalizeHVZ(false).normalizeST().qtToC().aToC();
	return path.commands as LineOrCurve[];
}
