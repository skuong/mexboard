import { DARK_THEME_FILTER } from '../../player/lib/dark-theme-filter';
import { DECK_ELEMENT_ID, type WebPageDeck } from './web-page-deck';

const PAGE_STYLE = `
html, body { margin: 0; height: 100%; background: #000; overflow: hidden; }
#stage { position: fixed; inset: 0; }
#screen { position: absolute; overflow: hidden; }
#world { position: absolute; top: 0; left: 0; transform-origin: 0 0; }
#world > div { position: absolute; }
#counter { position: fixed; right: 16px; bottom: 12px; padding: 4px 10px; border-radius: 999px;
	background: rgba(0, 0, 0, 0.6); color: #fff; font: 13px system-ui, sans-serif;
	opacity: 0; transition: opacity 0.3s; pointer-events: none; }
#counter.shown { opacity: 1; }
`;

/**
 * A complete web page that plays the deck offline: the deck saved as JSON,
 * the drawing's fonts, and the player script. Text from the drawing is escaped
 * so it can't end the tag it sits in.
 */
export function webPageHtml(deck: WebPageDeck, playerScript: string): string {
	const screenStyle = `background: ${cssColor(deck.background)};${
		deck.theme === 'dark' ? ` filter: ${DARK_THEME_FILTER};` : ''
	}`;
	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="Mexboard">
<title>${escapeHtml(deck.title)}</title>
<style>${PAGE_STYLE}#screen { ${escapeStyle(screenStyle)} }</style>
<style>${escapeStyle(deck.fontFaces)}</style>
</head>
<body>
<div id="stage"><div id="screen"><div id="world"></div></div></div>
<div id="counter" aria-live="polite"></div>
<script type="application/json" id="${DECK_ELEMENT_ID}">${escapeJson(deck)}</script>
<script>${escapeScript(playerScript)}</script>
</body>
</html>
`;
}

/** The colour as given when it looks like a CSS colour, so it can't add other rules. */
function cssColor(color: string): string {
	return /^[#\w(),.%\s-]+$/.test(color) ? color : '#ffffff';
}

function escapeHtml(text: string): string {
	return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** JSON with every "<" written as \u003c, which JSON.parse reads back unchanged. */
function escapeJson(value: unknown): string {
	return JSON.stringify(value).replace(/</g, '\\u003c');
}

function escapeStyle(css: string): string {
	return css.replace(/<\/style/gi, '<\\/style');
}

function escapeScript(code: string): string {
	return code.replace(/<\/script/gi, '<\\/script');
}
