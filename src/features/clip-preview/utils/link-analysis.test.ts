import { describe, expect, it } from 'vitest';
import {
	analyzeLink,
	mayLoadPreviewWithoutAsking,
} from '@/features/clip-preview/utils/link-analysis';

describe('analyzeLink', () => {
	it('hides a token and warns about a sign-in link', () => {
		const link = analyzeLink(
			'https://app.example.com/auth/magic?token=f81c2e7a9b04d3c56e1f&lang=en',
		);
		expect(link?.site).toBe('app.example.com');
		expect(link?.looksLikeSignIn).toBe(true);
		expect(link?.values).toEqual([
			{ name: 'token', value: 'f81c2e7a9b04d3c56e1f', isSecret: true },
			{ name: 'lang', value: 'en', isSecret: false },
		]);
		expect(link?.hiddenCount).toBe(1);
	});

	it('hides a token kept in the path', () => {
		const link = analyzeLink('https://example.com/reset/9f8e7d6c5b4a39281706aBcD');
		expect(link?.path).toBe('/reset/•••');
		expect(link?.looksLikeSignIn).toBe(true);
	});

	it('reads secrets from the fragment too', () => {
		const link = analyzeLink('https://example.com/callback#access_token=abc');
		expect(link?.values[0]?.isSecret).toBe(true);
	});

	it('treats a password in the address as a sign-in link', () => {
		expect(analyzeLink('https://me:hunter2@example.com/')?.looksLikeSignIn).toBe(true);
	});

	it('leaves an ordinary link alone', () => {
		const link = analyzeLink('https://github.com/skuong/mexboard/pulls?q=is%3Aopen');
		expect(link?.looksLikeSignIn).toBe(false);
		expect(link?.hiddenCount).toBe(0);
	});

	it('finds YouTube video ids', () => {
		expect(analyzeLink('https://www.youtube.com/watch?v=aB3xK9pQ2rT')?.youtubeVideoId).toBe(
			'aB3xK9pQ2rT',
		);
		expect(analyzeLink('https://youtu.be/aB3xK9pQ2rT?t=4')?.youtubeVideoId).toBe('aB3xK9pQ2rT');
		expect(analyzeLink('https://youtube.com/shorts/aB3xK9pQ2rT')?.youtubeVideoId).toBe(
			'aB3xK9pQ2rT',
		);
		expect(analyzeLink('https://example.com/watch?v=aB3xK9pQ2rT')?.youtubeVideoId).toBeNull();
	});

	it('gives nothing for text that is no address', () => {
		expect(analyzeLink('not a link')).toBeNull();
	});
});

describe('mayLoadPreviewWithoutAsking', () => {
	const mayLoad = (address: string) => {
		const link = analyzeLink(address);
		return link !== null && mayLoadPreviewWithoutAsking(link, ['example.com']);
	};

	it('visits a site by itself only once the user chose that for the site', () => {
		expect(mayLoad('https://example.com/news')).toBe(true);
		expect(mayLoad('https://another.com/news')).toBe(false);
	});

	it('never visits a sign-in link by itself, as a visit can use it up', () => {
		expect(mayLoad('https://example.com/login?token=abc123def456ghi789')).toBe(false);
	});

	it('never visits an unprotected address by itself', () => {
		expect(mayLoad('http://example.com/news')).toBe(false);
	});
});
