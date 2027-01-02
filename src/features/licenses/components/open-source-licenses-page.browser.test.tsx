import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { AboutSettings } from '@/features/preferences/components/about-settings';
import { useSettingsViewStore } from '@/features/preferences/stores/settings-view-store';
import { installFakeTauri } from '@/test/browser/fake-tauri';

const openSourceLicensesRow = page.getByRole('button', { name: 'Open source licenses' });

describe('Open source licenses in About', () => {
	beforeEach(async () => {
		installFakeTauri();
		useSettingsViewStore.getState().openSection('about');
		await render(
			<QueryClientProvider client={new QueryClient()}>
				<AboutSettings />
			</QueryClientProvider>,
		);
		await openSourceLicensesRow.click();
	});

	it('shows the full notice of a library and everything it covers', async () => {
		await page.getByRole('button', { name: /^tauri\s*and/ }).click();
		const notice = page.getByRole('dialog', { name: 'tauri' });
		await expect.element(notice.getByText('serde_json')).toBeInTheDocument();
		await expect.element(notice.getByText(/Version 2\.0, January 2004/)).toBeInTheDocument();
	});

	it('keeps the list open when Escape closes a notice', async () => {
		await page.getByRole('button', { name: /^Virgil/ }).click();
		await expect.element(page.getByRole('dialog', { name: 'Virgil' })).toBeVisible();
		await userEvent.keyboard('{Escape}');
		await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
		await expect.element(page.getByText('Fonts for drawings')).toBeInTheDocument();
	});

	it('goes back to About', async () => {
		await page.getByRole('button', { name: 'Back to About' }).click();
		await expect.element(openSourceLicensesRow).toBeVisible();
	});
});
