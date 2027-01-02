import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { installFakeTauri } from '@/test/browser/fake-tauri';
import { AboutSettings } from './about-settings';

describe("Mexboard's legal pages in About", () => {
	let openedUrls: string[];

	beforeEach(async () => {
		openedUrls = installFakeTauri().openedUrls;
		await render(
			<QueryClientProvider client={new QueryClient()}>
				<AboutSettings />
			</QueryClientProvider>,
		);
	});

	it.each([
		{ label: 'Terms of use', url: 'https://mexboard.com/terms' },
		{ label: 'Privacy policy', url: 'https://mexboard.com/privacy' },
	])('opens the $label in the browser', async ({ label, url }) => {
		await page.getByRole('button', { name: label }).click();
		await expect.poll(() => openedUrls).toEqual([url]);
	});
});
