import type { PlacedParts } from '../layout/placed-parts';
import type { ThemeStyle } from './slide-themes';

export function inThemeStyle(parts: PlacedParts, theme: ThemeStyle): PlacedParts {
	return {
		...parts,
		texts: parts.texts.map((text) => ({
			font: text.role === 'title' ? theme.titleFont : theme.bodyFont,
			color: theme.ink,
			...text,
		})),
	};
}
