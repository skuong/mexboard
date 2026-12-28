import { convertToExcalidrawElements } from '@excalidraw/excalidraw';
import {
	type LucideIconIndex,
	loadLucideIconIndex,
} from '@/features/icons/lucide/lucide-icon-index';
import { DEFAULT_LUCIDE_ICON_STYLE } from '@/features/icons/lucide/lucide-icon-style';
import { lucideIconToSvg } from '@/features/icons/lucide/lucide-snippets';
import { lucideShapes } from '@/features/icons/lucide/shapes/lucide-shapes';
import { readSvgShapes } from '@/features/icons/lucide/shapes/svg-shapes';
import { rankByWords } from '@/utils/rank-by-words';
import { formatIconName } from './icon-name';
import { centeredIn, type IconProblem, listClosest, type SlideIcon } from './slide-icon';

const LARGE_ICON_SIZE = 90;

export async function loadLucideSlideIcon(
	name: string,
	strokeColor: string,
): Promise<SlideIcon | IconProblem> {
	const index = await loadLucideIconIndex();
	const icon = index.findByName(name);
	if (!icon) return noSuchIcon(name, index);

	const shapes = readSvgShapes(lucideIconToSvg(icon.Component, DEFAULT_LUCIDE_ICON_STYLE));
	return {
		drawIn: (area) => {
			const { x, y, width: size } = centeredIn(area, 1, 1);
			const ink = { strokeColor, strokeWidth: size < LARGE_ICON_SIZE ? 3 : 4 };
			return {
				elements: convertToExcalidrawElements(lucideShapes(shapes, { x, y, size }, ink)),
				files: {},
			};
		},
	};
}

function noSuchIcon(name: string, { icons }: LucideIconIndex): IconProblem {
	const closest = rankByWords(icons, name, ({ id, tags }) => ({ name: id, tags }))
		.slice(0, 3)
		.map(({ id }) => formatIconName('lucide', id));
	return { problem: `Lucide has no icon named "${name}".${listClosest(closest)}` };
}
