import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import '@/main.css';
import { useAuthBearerTokenStore } from '@/features/auth/stores/auth-bearer-token-store';
import { installFakeTauri } from '@/test/browser/fake-tauri';
import { fetchSyncAllowance, type SyncAllowance } from '../lib/fetch-sync-allowance';
import { UsageSettingsGroup } from './usage-settings-group';

vi.mock('../lib/fetch-sync-allowance', () => ({ fetchSyncAllowance: vi.fn() }));

const freePlan: SyncAllowance = {
	plan: 'free',
	limits: {
		clipsPerDay: 50,
		fileBytesPerMonth: 500_000_000,
		largestFileBytes: 100_000_000,
		waitingFileBytes: 500_000_000,
		publishedDecks: 5,
		slideBytes: 100_000_000,
	},
	used: {
		clipsToday: 12,
		fileBytesThisMonth: 420_000_000,
		waitingFileBytes: 0,
		publishedDecks: 2,
		slideBytes: 31_000_000,
	},
};

async function openUsage() {
	installFakeTauri();
	const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
	await render(
		<QueryClientProvider client={queryClient}>
			<UsageSettingsGroup />
		</QueryClientProvider>,
	);
}

describe("the plan's usage", () => {
	beforeEach(() => useAuthBearerTokenStore.setState({ token: 'session-token' }));

	it('shows how much of each limit is used', async () => {
		vi.mocked(fetchSyncAllowance).mockResolvedValue(freePlan);
		await openUsage();
		await expect.element(page.getByText('12 of 50')).toBeVisible();
		await expect.element(page.getByText('420 MB of 500 MB')).toBeVisible();
		await expect.element(page.getByText('up to 100 MB', { exact: false })).toBeVisible();
	});

	it('warns only about the limit that is nearly reached', async () => {
		vi.mocked(fetchSyncAllowance).mockResolvedValue(freePlan);
		await openUsage();
		await expect.element(page.getByText('Near the limit. Starts again on the 1st')).toBeVisible();
		await expect
			.element(page.getByText('Starts again at midnight UTC', { exact: true }))
			.toBeVisible();
	});

	it('shows only what is used while a limit is not in force', async () => {
		vi.mocked(fetchSyncAllowance).mockResolvedValue({
			...freePlan,
			limits: { ...freePlan.limits, clipsPerDay: null },
		});
		await openUsage();
		await expect.element(page.getByText('12', { exact: true })).toBeVisible();
	});

	it('stays hidden while the server has no usage to show', async () => {
		vi.mocked(fetchSyncAllowance).mockRejectedValue(new Error('404'));
		await openUsage();
		await expect.poll(() => vi.mocked(fetchSyncAllowance).mock.calls.length).toBeGreaterThan(0);
		await expect.element(page.getByText('Usage')).not.toBeInTheDocument();
	});
});
