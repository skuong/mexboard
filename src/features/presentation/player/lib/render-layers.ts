import { exportToSvg, getCommonBounds } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles } from '@excalidraw/excalidraw/types';
import { filesForDarkTheme } from '@/features/drawing-image-colors/lib/files-for-dark-theme';
import type { SceneRect } from '../../model/deck';
import type { LayerPlan } from './layer-plan';

/** A layer drawn as SVG markup, placed in scene coordinates. */
export type RenderedLayer = LayerPlan & { rect: SceneRect; markup: string };

type RenderOptions = {
	elements: readonly ExcalidrawElement[];
	files: BinaryFiles;
	theme: 'light' | 'dark';
};

/**
 * Draws each layer with Excalidraw's own SVG export, so shapes look exactly as
 * on the canvas. They're drawn in light colors: the stage puts the dark theme's
 * filter on all of them at once, and images are recolored to come through it.
 */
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
			const [minX, minY, maxX, maxY] = getCommonBounds(layerElements);
			const rect = { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
			return { ...plan, rect, markup: svg.outerHTML };
		}),
	);
}
