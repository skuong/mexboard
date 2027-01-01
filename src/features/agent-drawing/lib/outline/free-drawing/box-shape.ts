import type { DrawnShape_Serialize } from '@/bindings';
import type { SlideShape } from '../layout/slide-shape';
import type { ThemeStyle } from '../theme/slide-themes';
import { areaOf, type BoxKind } from './shape-kinds';
import { shapePaint } from './shape-paint';

export function boxShape(
	source: DrawnShape_Serialize,
	kind: BoxKind,
	theme: ThemeStyle,
): SlideShape {
	const placedAndPainted = { ...areaOf(source), ...shapePaint(source, theme) };
	if (kind !== 'rectangle') return { kind, ...placedAndPainted };
	return { kind, cornerRadius: source.cornerRadius ?? 0, ...placedAndPainted };
}
