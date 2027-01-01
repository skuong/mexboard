import type { DrawnAlign } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import type { SlideFont } from '../theme/slide-font';

export type StyledWords = {
	words: string;
	fontSize: number;
	font: SlideFont;
	color: string;
	align: DrawnAlign;
	wordsBeforeCapitals?: string;
};

export type FreeText = StyledWords & {
	lines: string[];
	area: SceneRect;
	wrapsAtWidth: boolean;
};

export const USUAL_TEXT_SIZE = 36;
