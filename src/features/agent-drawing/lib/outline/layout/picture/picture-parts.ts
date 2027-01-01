import type { PictureShape } from '../../picture/read-picture';
import type { ThemeStyle } from '../../theme/slide-themes';
import { themeColor } from '../../theme/theme-color';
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
				fill: shape.fill && themeColor(shape.fill, theme),
				stroke: shape.stroke && themeColor(shape.stroke, theme),
				lineWidth: Math.max(THINNEST_LINE, shape.lineWidth ?? theme.lineWidth),
				isDrawnByHand: theme.isDrawnByHand,
			},
		})),
	};
}
