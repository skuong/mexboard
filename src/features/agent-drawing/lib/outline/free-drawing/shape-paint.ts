import type { DrawnShape_Serialize } from '@/bindings';
import type { ShapePaint } from '../layout/slide-shape';
import type { ThemeStyle } from '../theme/slide-themes';
import { themeColor } from '../theme/theme-color';

export function shapePaint(
	{ fill, stroke, strokeWidth, hatched, dashed, opacity }: DrawnShape_Serialize,
	theme: ThemeStyle,
): ShapePaint {
	const strokeOrInk = stroke ?? (fill ? null : 'ink');
	return {
		fill: fill ? themeColor(fill, theme) : undefined,
		stroke: strokeOrInk ? themeColor(strokeOrInk, theme) : undefined,
		lineWidth: strokeWidth ?? theme.lineWidth + 1,
		isHatched: hatched,
		isDashed: dashed,
		opacity: opacity ?? undefined,
		isDrawnByHand: theme.isDrawnByHand,
	};
}
