import type { ExportScene } from '../lib/export-scene';
import { buildWebPageDeck } from '../web-page/build-web-page-deck';
import playerScript from '../web-page/runtime/main?bundled-script';
import { webPageHtml } from '../web-page/web-page-html';

export async function exportWebPage(scene: ExportScene): Promise<Uint8Array> {
	const deck = await buildWebPageDeck(scene);
	return new TextEncoder().encode(webPageHtml(deck, playerScript));
}
