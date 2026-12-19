import { describe, expect, it } from 'vitest';
import { DECK_ELEMENT_ID, type WebPageDeck } from './web-page-deck';
import { webPageHtml } from './web-page-html';

const deck: WebPageDeck = {
	title: 'Plans <for> 2027',
	theme: 'light',
	background: '#ffffff',
	slides: [],
	layers: [
		{
			frameId: 'one',
			stepId: null,
			morphId: null,
			rect: { x: 0, y: 0, width: 10, height: 10 },
			markup: '<svg><text></script><b>bold</b></text></svg>',
		},
	],
	morphs: {},
	fontFaces: '@font-face { font-family: Virgil; }',
};

function savedDeck(html: string): WebPageDeck {
	const start = html.indexOf(`id="${DECK_ELEMENT_ID}">`) + DECK_ELEMENT_ID.length + 6;
	return JSON.parse(html.slice(start, html.indexOf('</script>', start)));
}

describe('webPageHtml', () => {
	it('saves the deck so the player reads it back unchanged', () => {
		expect(savedDeck(webPageHtml(deck, ''))).toEqual(deck);
	});

	it('keeps text from the drawing from ending its tag', () => {
		const html = webPageHtml(deck, 'const tag = "</script>";');
		expect(html).toContain('<title>Plans &lt;for&gt; 2027</title>');
		expect(html.match(/<\/script>/g)).toHaveLength(2);
		expect(html).toContain('"<\\/script>"');
	});

	it('uses the dark theme filter only for dark drawings', () => {
		expect(webPageHtml(deck, '')).not.toContain('filter:');
		expect(webPageHtml({ ...deck, theme: 'dark' }, '')).toContain('filter: invert(93%)');
	});

	it('falls back to white for a background that is not a colour', () => {
		const html = webPageHtml({ ...deck, background: 'red; } body { display: none' }, '');
		expect(html).toContain('background: #ffffff;');
	});
});
