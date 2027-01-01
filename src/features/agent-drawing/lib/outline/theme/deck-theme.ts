import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { SlideTheme } from '@/bindings';
import { readOutlinePart } from '../outline-part';
import { DEFAULT_THEME } from './slide-themes';

export function deckTheme(
	elements: readonly ExcalidrawElement[],
	askedFor: SlideTheme | null | undefined,
): SlideTheme {
	return askedFor ?? themeOfFirstSlide(elements) ?? DEFAULT_THEME;
}

function themeOfFirstSlide(elements: readonly ExcalidrawElement[]): SlideTheme | undefined {
	for (const element of elements) {
		const theme = element.isDeleted ? undefined : readOutlinePart(element)?.theme;
		if (theme) return theme;
	}
}
