import type { DrawnShape_Serialize } from '@/bindings';
import type { SlidePoint, SlideShape } from '../layout/slide-shape';
import type { ThemeStyle } from '../theme/slide-themes';
import { type ArrowTarget, arrowPoints } from './arrow-between';
import { shapePaint } from './shape-paint';

export type ArrowTargets = ReadonlyMap<string, ArrowTarget>;

export function lineShape(source: DrawnShape_Serialize, theme: ThemeStyle): SlideShape {
	const paint = shapePaint(source, theme);
	const points = givenPoints(source);
	const closedPoints = [...points, ...points.slice(0, 1)];
	return {
		kind: 'line',
		points: paint.fill ? closedPoints : points,
		isCurved: source.curved,
		...paint,
	};
}

export function arrowShape(
	source: DrawnShape_Serialize,
	targets: ArrowTargets,
	theme: ThemeStyle,
): SlideShape {
	const points = arrowPoints({
		from: source.from ? targets.get(source.from) : undefined,
		to: source.to ? targets.get(source.to) : undefined,
		points: givenPoints(source),
	});
	return { kind: 'arrow', points, isCurved: source.curved, ...shapePaint(source, theme) };
}

const givenPoints = ({ points = [] }: DrawnShape_Serialize) =>
	points.map(([x, y]): SlidePoint => [x ?? 0, y ?? 0]);
