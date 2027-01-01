import type { OutlineSlide_Serialize } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import type { TextRuler } from '../text-ruler';
import type { ThemeStyle } from '../theme/slide-themes';
import { centeredTitle } from './centered-title';
import { SLIDE_MARGIN } from './heading/slide-heading';
import { leftAlignedTitle } from './left-aligned-title';
import type { PlacedParts } from './placed-parts';
import { titleBesidePicture } from './title-beside-picture';
import { wrapInFont } from './wrap-in-font';

export function titleSlide(
	slide: OutlineSlide_Serialize,
	titleSize: number,
	slideArea: SceneRect,
	theme: ThemeStyle,
	ruler: TextRuler,
): PlacedParts {
	if (slide.picture) return titleBesidePicture(slide, titleSize, slideArea, theme, ruler);
	if (theme.isDrawnByHand) {
		return centeredTitle(slide, titleSize, slideArea, wrapInFont(theme.titleFont, ruler));
	}
	const width = slideArea.width - 2 * SLIDE_MARGIN;
	return leftAlignedTitle(slide, titleSize, slideArea, width, theme, ruler);
}
