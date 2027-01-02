import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { emit } from '@tauri-apps/api/event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import '@/main.css';
import { type ConnectionStatus, commands } from '@/bindings';
import { useAuthBearerTokenStore } from '@/features/auth/stores/auth-bearer-token-store';
import { startSync, stopSync } from '@/features/sync/lib/start-and-stop-sync';
import { isSyncTurnedOff } from '@/features/sync/lib/sync-turned-off';
import { installFakeTauri } from '@/test/browser/fake-tauri';
import { SyncSettingsGroup } from './sync-settings-group';

vi.mock('@/features/sync/lib/start-and-stop-sync', () => ({
	startSync: vi.fn(),
	stopSync: vi.fn(),
}));
vi.mock('@/features/subscription/hooks/use-customer-state', () => ({
	useCustomerState: () => ({ data: { activeSubscriptions: [{ amount: 0 }] }, isSuccess: true }),
}));

const readStatus = vi.spyOn(commands, 'syncConnectionStatus');
const syncSwitch = () => page.getByRole('switch', { name: 'Sync clips' });

async function openSyncSettings(status: ConnectionStatus) {
	installFakeTauri();
	readStatus.mockResolvedValue(status);
	await render(
		<QueryClientProvider client={new QueryClient()}>
			<SyncSettingsGroup />
		</QueryClientProvider>,
	);
}

async function changeConnection(status: ConnectionStatus) {
	readStatus.mockResolvedValue(status);
	await emit('sync::connection-changed', status);
}

describe('the Sync clips row', () => {
	beforeEach(() => {
		sessionStorage.clear();
		vi.mocked(startSync).mockClear();
		vi.mocked(stopSync).mockClear();
		useAuthBearerTokenStore.setState({ token: 'session-token' });
	});

	it('stays on and says that it is reconnecting after a lost connection', async () => {
		await openSyncSettings('connected');
		await expect.element(page.getByText('On. Clips you copy', { exact: false })).toBeVisible();

		await changeConnection('reconnecting');

		await expect.element(page.getByText('Reconnecting…', { exact: false })).toBeVisible();
		await expect.element(syncSwitch()).toBeChecked();
	});

	it('can be turned off while it is reconnecting', async () => {
		await openSyncSettings('reconnecting');
		await expect.element(syncSwitch()).toBeChecked();

		await syncSwitch().click();

		expect(stopSync).toHaveBeenCalledOnce();
		expect(isSyncTurnedOff()).toBe(true);
	});

	it('starts syncing when it is turned on', async () => {
		await openSyncSettings('off');
		await syncSwitch().click();
		expect(startSync).toHaveBeenCalledOnce();
		expect(isSyncTurnedOff()).toBe(false);
	});

	it('is off and says what to do once the sign-in has ended', async () => {
		await openSyncSettings('sign-in-ended');
		await expect
			.element(page.getByText('Sign out and sign in again', { exact: false }))
			.toBeVisible();
		await expect.element(syncSwitch()).not.toBeChecked();
	});
});
