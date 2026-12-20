/** The public slide library on mexboard.com. */
export const SLIDE_LIBRARY_URL = 'https://mexboard.com/slides';

/** What the library doesn't allow; the publish dialog asks people to follow it. */
export const LIBRARY_RULES_URL = 'https://mexboard.com/slide-library-rules';

/** A published deck's page on mexboard.com. */
export function deckPageUrl(slug: string): string {
	return `${SLIDE_LIBRARY_URL}/${slug}`;
}
