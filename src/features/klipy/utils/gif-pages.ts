import type { Gif, GifPage } from '@/bindings';

/**
 * Stops loading more after this many pages (24 GIFs each). Every loaded GIF
 * stays in the grid's layout, so this keeps a long scroll from growing
 * without end; searching narrows things down better than scrolling anyway.
 */
export const MAX_GIF_PAGES = 10;

/** The page to load after `lastPage`, or `undefined` when the feed should stop. */
export function nextGifPage(lastPage: GifPage, loadedPages: GifPage[]): number | undefined {
	if (!lastPage.hasNext || loadedPages.length >= MAX_GIF_PAGES) return undefined;
	return lastPage.page + 1;
}

/** KLIPY can repeat a GIF on a later page; the grid needs each one once. */
export function uniqueBySlug(pages: GifPage[]): Gif[] {
	const seen = new Set<string>();
	const gifs: Gif[] = [];
	for (const page of pages) {
		for (const gif of page.gifs) {
			if (seen.has(gif.slug)) continue;
			seen.add(gif.slug);
			gifs.push(gif);
		}
	}
	return gifs;
}
