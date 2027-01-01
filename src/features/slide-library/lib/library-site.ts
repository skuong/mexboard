export const SLIDE_LIBRARY_URL = 'https://mexboard.com/slides';

export const LIBRARY_RULES_URL = 'https://mexboard.com/slide-library-rules';

export function deckPageUrl(slug: string): string {
	return `${SLIDE_LIBRARY_URL}/${slug}`;
}
