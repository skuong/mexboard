import { PictureProblem } from './picture-problem';

export type SvgMatrix = readonly [a: number, b: number, c: number, d: number, e: number, f: number];

export const UNCHANGED: SvgMatrix = [1, 0, 0, 1, 0, 0];

const TRANSFORM_CALL = /(\w+)\s*\(([^)]*)\)/g;

export function readTransform(transform = ''): SvgMatrix {
	const calls = [...transform.matchAll(TRANSFORM_CALL)];
	return calls.reduce<SvgMatrix>((matrix, [, name = '', numbers = '']) => {
		const values = numbers
			.split(/[\s,]+/)
			.filter(Boolean)
			.map(Number);
		return combine(matrix, matrixOf(name, values));
	}, UNCHANGED);
}

export function combine(outer: SvgMatrix, inner: SvgMatrix): SvgMatrix {
	const [a, b, c, d, e, f] = outer;
	const [a2, b2, c2, d2, e2, f2] = inner;
	return [
		a * a2 + c * b2,
		b * a2 + d * b2,
		a * c2 + c * d2,
		b * c2 + d * d2,
		a * e2 + c * f2 + e,
		b * e2 + d * f2 + f,
	];
}

export const scaleOf = ([a, b, c, d]: SvgMatrix) => Math.sqrt(Math.abs(a * d - b * c));

export const keepsSidesLevel = ([, b, c]: SvgMatrix) => Math.abs(b) < 1e-6 && Math.abs(c) < 1e-6;

function matrixOf(name: string, values: readonly number[]): SvgMatrix {
	const [first = 0, second, third] = values;
	switch (name) {
		case 'translate':
			return [1, 0, 0, 1, first, second ?? 0];
		case 'scale':
			return [first, 0, 0, second ?? first, 0, 0];
		case 'rotate':
			return rotationAround(toRadians(first), second ?? 0, third ?? 0);
		case 'skewX':
			return [1, 0, Math.tan(toRadians(first)), 1, 0, 0];
		case 'skewY':
			return [1, Math.tan(toRadians(first)), 0, 1, 0, 0];
		case 'matrix': {
			const [a = 1, b = 0, c = 0, d = 1, e = 0, f = 0] = values;
			return [a, b, c, d, e, f];
		}
		default:
			throw new PictureProblem(`the picture uses an unknown transform, "${name}".`);
	}
}

function rotationAround(angle: number, x: number, y: number): SvgMatrix {
	const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
	const rotation: SvgMatrix = [cos, sin, -sin, cos, 0, 0];
	return combine(combine([1, 0, 0, 1, x, y], rotation), [1, 0, 0, 1, -x, -y]);
}

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
