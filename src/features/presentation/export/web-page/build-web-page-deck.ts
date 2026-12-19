import { planLayers } from '../../player/lib/layer-plan';
import { renderLayers } from '../../player/lib/render-layers';
import { sceneFontFaces } from '../../player/lib/scene-fonts';
import type { ExportScene } from '../lib/export-scene';
import type { WebPageDeck } from './web-page-deck';

/** Draws the deck's pictures the way the app's player does, to save in a web page. */
export async function buildWebPageDeck(scene: ExportScene): Promise<WebPageDeck> {
	const slides = [...scene.slides];
	const rendered = await renderLayers(planLayers(scene.elements, slides), scene);
	return {
		title: scene.title,
		theme: scene.theme,
		background: scene.viewBackgroundColor,
		slides,
		layers: rendered.map(({ frameId, stepId, rect, markup }) => ({
			frameId,
			stepId,
			rect,
			markup,
		})),
		fontFaces: await sceneFontFaces(scene.elements),
	};
}
