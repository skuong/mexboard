import type { OutlineSlide_Serialize } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import { readPicture } from '../picture/read-picture';
import type { TextRuler } from '../text-ruler';
import type { ThemeStyle } from '../theme/slide-themes';
import { SLIDE_MARGIN, TOP_MARGIN } from './heading/slide-heading';
import { leftAlignedTitle } from './left-aligned-title';
import { pictureParts } from './picture/picture-parts';
import { placePicture } from './picture/place-picture';
import { joinParts, type PlacedParts } from './placed-parts';

const GAP = 80;
const TITLE_SHARE = 0.52;

export function titleBesidePicture(
	slide: OutlineSlide_Serialize,
	titleSize: number,
	slideArea: SceneRect,
	theme: ThemeStyle,
	ruler: TextRuler,
): PlacedParts {
	const width = slideArea.width - 2 * SLIDE_MARGIN;
	const titleWidth = width * TITLE_SHARE;
	const title = leftAlignedTitle(slide, titleSize, slideArea, titleWidth, theme, ruler);
	if (!slide.picture) return title;
	const shapes = placePicture(readPicture(slide.picture.drawing), {
		x: SLIDE_MARGIN + titleWidth + GAP,
		y: TOP_MARGIN,
		width: width - titleWidth - GAP,
		height: slideArea.height - 2 * TOP_MARGIN,
	});
	return joinParts(title, pictureParts(shapes, theme));
}
