/** The deck id in a mexboard://library/<deck id> link from a deck page, or null for any other link. */
export function deckIdFromLibraryLink(link: string): string | null {
	let url: URL;
	try {
		url = new URL(link);
	} catch {
		return null;
	}
	if (url.protocol !== 'mexboard:' || url.host !== 'library') return null;
	const deckId = url.pathname.replace(/^\//, '');
	return /^[0-9a-f-]{1,64}$/i.test(deckId) ? deckId : null;
}
