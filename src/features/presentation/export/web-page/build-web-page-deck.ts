import { morphingElementIds, planMorphs } from '../../model/morph-pairs';
import { planLayers } from '../../player/lib/layer-plan';
import { renderLayers } from '../../player/lib/render-layers';
import { sceneFontFaces } from '../../player/lib/scene-fonts';
import type { ExportScene } from '../lib/export-scene';
import type { WebPageDeck } from './web-page-deck';

/** Draws the deck's pictures the way the app's player does, to save in a web page. */
export async function buildWebPageDeck(scene: ExportScene): Promise<WebPageDeck> {
	const slides = [...scene.slides];
	const morphs = planMorphs(scene.elements, slides);
	const plans = planLayers(scene.elements, slides, morphingElementIds(morphs));
	const rendered = await renderLayers(plans, scene);
	return {
		title: scene.title,
		theme: scene.theme,
		background: scene.viewBackgroundColor,
		slides,
		morphs,
		layers: rendered.map(({ frameId, stepId, morphId, rect, markup }) => ({
			frameId,
			stepId,
			morphId,
			rect,
			markup,
		})),
		fontFaces: await sceneFontFaces(scene.elements),
	};
}
