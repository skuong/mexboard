export const SLIDE_LIBRARY_URL = 'https://mexboard.com/slides';

export function deckPageUrl(slug: string): string {
	return `${SLIDE_LIBRARY_URL}/${slug}`;
}
