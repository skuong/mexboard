import type { PictureShape } from '../../picture/read-picture';
import type { ThemeStyle } from '../../theme/slide-themes';
import { noParts, type PlacedParts } from '../placed-parts';

const THINNEST_LINE = 2;

export function pictureParts(shapes: readonly PictureShape[], theme: ThemeStyle): PlacedParts {
	return {
		...noParts(),
		shapes: shapes.map(({ shape }) => ({
			role: 'picture',
			group: 'picture',
			shape: {
				...shape,
				fill: themeColor(shape.fill, theme),
				stroke: themeColor(shape.stroke, theme),
				lineWidth: Math.max(THINNEST_LINE, shape.lineWidth ?? theme.lineWidth),
				isDrawnByHand: theme.isDrawnByHand,
			},
		})),
	};
}

function themeColor(color: string | undefined, theme: ThemeStyle): string | undefined {
	const { ink, accent, soft, paper, deep, quiet } = theme;
	const colorByName: Record<string, string> = { ink, accent, soft, paper, deep, quiet };
	return color && (colorByName[color] ?? color);
}
