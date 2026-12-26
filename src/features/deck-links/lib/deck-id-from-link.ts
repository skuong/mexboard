/** What a mexboard:// link does with the deck it names. */
export type DeckLinkKind = 'library' | 'shared';

/** The deck id in a mexboard://<kind>/<deck id> link, or null for any other link. */
export function deckIdFromLink(link: string, kind: DeckLinkKind): string | null {
	let url: URL;
	try {
		url = new URL(link);
	} catch {
		return null;
	}
	if (url.protocol !== 'mexboard:' || url.host !== kind) return null;
	const deckId = url.pathname.replace(/^\//, '');
	return /^[0-9a-f-]{1,64}$/i.test(deckId) ? deckId : null;
}
