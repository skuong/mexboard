import type { Gif, GifPage } from '@/bindings';

export const MAX_GIF_PAGES = 10;

export function nextGifPage(lastPage: GifPage, loadedPages: GifPage[]): number | undefined {
	if (!lastPage.hasNext || loadedPages.length >= MAX_GIF_PAGES) return undefined;
	return lastPage.page + 1;
}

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
