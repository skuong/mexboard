import { exportToSvg, getCommonBounds } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles } from '@excalidraw/excalidraw/types';
import { filesForDarkTheme } from '@/features/drawing-image-colors/lib/files-for-dark-theme';
import type { SceneRect } from '../../model/deck';
import { boxAround } from './layer-box';
import type { LayerPlan } from './layer-plan';

export type RenderedLayer = LayerPlan & { rect: SceneRect; markup: string };

type RenderOptions = {
	elements: readonly ExcalidrawElement[];
	files: BinaryFiles;
	theme: 'light' | 'dark';
};

export async function renderLayers(
	plans: readonly LayerPlan[],
	{ elements, files, theme }: RenderOptions,
): Promise<RenderedLayer[]> {
	const shownFiles = theme === 'dark' ? await filesForDarkTheme(elements, files) : files;
	const byId = new Map(elements.map((element) => [element.id, element]));
	return Promise.all(
		plans.map(async (plan) => {
			const layerElements = plan.elementIds.flatMap((id) => byId.get(id) ?? []);
			const svg = await exportToSvg({
				elements: layerElements,
				files: shownFiles,
				exportPadding: 0,
				skipInliningFonts: true,
				appState: { exportBackground: false, exportWithDarkMode: false },
			});
			svg.setAttribute('width', '100%');
			svg.setAttribute('height', '100%');
			svg.style.overflow = 'visible';
			const rect = boxAround(getCommonBounds(layerElements));
			svg.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);
			return { ...plan, rect, markup: svg.outerHTML };
		}),
	);
}
