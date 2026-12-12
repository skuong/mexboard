import { describe, expect, it } from 'vitest';
import type { Gif, GifPage } from '@/bindings';
import { MAX_GIF_PAGES, nextGifPage, uniqueBySlug } from '@/features/klipy/utils/gif-pages';

function gif(slug: string): Gif {
	return {
		slug,
		title: slug,
		width: 200,
		height: 150,
		stillUrl: `https://example.com/${slug}.jpg`,
		previewUrl: `https://example.com/${slug}.mp4`,
		fileUrl: `https://example.com/${slug}.gif`,
		blurPreview: null,
	};
}

function page(number: number, slugs: string[], hasNext = true): GifPage {
	return { page: number, hasNext, gifs: slugs.map(gif) };
}

describe('nextGifPage', () => {
	it('asks for the page after the last one', () => {
		const pages = [page(1, ['a']), page(2, ['b'])];
		expect(nextGifPage(pages[1], pages)).toBe(3);
	});

	it('stops when KLIPY has no more pages', () => {
		const pages = [page(1, ['a'], false)];
		expect(nextGifPage(pages[0], pages)).toBeUndefined();
	});

	it('stops after the page limit', () => {
		const pages = Array.from({ length: MAX_GIF_PAGES }, (_, i) => page(i + 1, [`gif-${i}`]));
		expect(nextGifPage(pages[pages.length - 1], pages)).toBeUndefined();
		expect(nextGifPage(pages[pages.length - 2], pages.slice(0, -1))).toBe(MAX_GIF_PAGES);
	});
});

describe('uniqueBySlug', () => {
	it('keeps the first copy of a GIF that KLIPY repeats on a later page', () => {
		const gifs = uniqueBySlug([page(1, ['a', 'b']), page(2, ['b', 'c'])]);
		expect(gifs.map((g) => g.slug)).toEqual(['a', 'b', 'c']);
	});

	it('returns nothing when no pages have loaded', () => {
		expect(uniqueBySlug([])).toEqual([]);
	});
});
