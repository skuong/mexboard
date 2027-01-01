import type { OutlineSlide_Serialize } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import type { TextRuler } from '../../text-ruler';
import type { ThemeStyle } from '../../theme/slide-themes';
import type { PlacedParts } from '../placed-parts';

export type SlideHeading = { parts: PlacedParts; contentArea: SceneRect };

export type PlaceHeading = (
	slide: Pick<OutlineSlide_Serialize, 'title' | 'icon'>,
	slideArea: SceneRect,
	theme: ThemeStyle,
	ruler: TextRuler,
) => SlideHeading;

export const SLIDE_MARGIN = 100;
export const TOP_MARGIN = 80;
export const GAP_AFTER_ICON = 28;
export const GAP_UNDER_TITLE = 60;

export function contentAreaFrom(x: number, y: number, slideArea: SceneRect): SceneRect {
	const height = Math.max(0, slideArea.height - TOP_MARGIN - y);
	return { x, y, width: slideArea.width - SLIDE_MARGIN - x, height };
}
