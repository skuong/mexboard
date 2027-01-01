import type { ExcalidrawElementSkeleton } from '@excalidraw/excalidraw/data/transform';
import type { SceneRect } from '@/features/presentation/model/deck';
import { SLIDE_FONTS } from './theme/slide-font';
import type { ThemeStyle } from './theme/slide-themes';

const PICTURE_PADDING = 24;
const FILLED_SHAPES: readonly string[] = ['rectangle', 'diamond', 'ellipse'];

export function diagramInTheme(
	skeletons: readonly ExcalidrawElementSkeleton[],
	theme: ThemeStyle,
): ExcalidrawElementSkeleton[] {
	if (theme.isDrawnByHand) return [...skeletons];
	return skeletons.flatMap((skeleton) => {
		if (skeleton.type === 'image') return onWhitePaper(skeleton, theme);
		return [inThemeColors(skeleton, theme)];
	});
}

function inThemeColors(
	skeleton: ExcalidrawElementSkeleton,
	{ ink, paper, bodyFont }: ThemeStyle,
): ExcalidrawElementSkeleton {
	const words = { strokeColor: ink, fontFamily: SLIDE_FONTS[bodyFont].excalidrawId };
	const isText = skeleton.type === 'text';
	return {
		...skeleton,
		...(isText ? words : { strokeColor: ink, roughness: 0 }),
		...(FILLED_SHAPES.includes(skeleton.type) && { backgroundColor: paper, fillStyle: 'solid' }),
		...('label' in skeleton && skeleton.label && { label: { ...skeleton.label, ...words } }),
	} as ExcalidrawElementSkeleton;
}

function onWhitePaper(
	picture: ExcalidrawElementSkeleton,
	{ isDark }: ThemeStyle,
): ExcalidrawElementSkeleton[] {
	if (!isDark) return [picture];
	const { x = 0, y = 0, width = 0, height = 0 } = picture as Partial<SceneRect>;
	const paper = {
		type: 'rectangle' as const,
		x: x - PICTURE_PADDING,
		y: y - PICTURE_PADDING,
		width: width + 2 * PICTURE_PADDING,
		height: height + 2 * PICTURE_PADDING,
		backgroundColor: '#ffffff',
		strokeColor: 'transparent',
		fillStyle: 'solid' as const,
	};
	return [paper, picture];
}
