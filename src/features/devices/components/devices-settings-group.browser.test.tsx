import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import '@/main.css';
import { useAuthBearerTokenStore } from '@/features/auth/stores/auth-bearer-token-store';
import { fetchUserDevices, type UserDevice } from '@/features/devices/lib/fetch-user-devices';
import { removeUserDevice } from '@/features/devices/lib/remove-user-device';
import { useSyncEncryptionStore } from '@/features/sync-encryption/stores/sync-encryption-store';
import { installFakeTauri } from '@/test/browser/fake-tauri';
import { DevicesSettingsGroup } from './devices-settings-group';

vi.mock('@/features/devices/lib/fetch-user-devices', () => ({ fetchUserDevices: vi.fn() }));
vi.mock('@/features/devices/lib/remove-user-device', () => ({ removeUserDevice: vi.fn() }));

const thisComputer: UserDevice = {
	id: 'this-computer',
	name: 'Work laptop',
	platform: 'linux',
	lastSeenAt: Date.now(),
	isConnected: true,
	syncKeyState: 'current',
	canReceiveFiles: true,
};
const lostPhone: UserDevice = {
	...thisComputer,
	id: 'lost-phone',
	name: 'Lost phone',
	platform: 'android',
};

const removeLostPhone = () => page.getByRole('button', { name: 'Remove Lost phone' });
const confirmRemoval = () => page.getByRole('dialog').getByRole('button', { name: 'Remove' });
const newKeySwitch = () => page.getByRole('switch', { name: 'Make a new encryption key' });

async function openDevices(phone: UserDevice = lostPhone) {
	vi.mocked(fetchUserDevices).mockResolvedValue([phone, thisComputer]);
	const { calls } = installFakeTauri({ syncDeviceId: 'this-computer' });
	await render(
		<QueryClientProvider client={new QueryClient()}>
			<DevicesSettingsGroup />
		</QueryClientProvider>,
	);
	return { madeNewKey: () => calls.includes('reset_sync_key') };
}

describe('removing a device', () => {
	beforeEach(() => {
		vi.mocked(removeUserDevice).mockReset().mockResolvedValue(undefined);
		useAuthBearerTokenStore.setState({ token: 'session-token' });
		useSyncEncryptionStore.setState({ status: { state: 'on', securityCode: '12345 67890' } });
	});

	it("isn't offered for this computer", async () => {
		await openDevices();
		await expect.element(removeLostPhone()).toBeVisible();
		const removeThisComputer = page.getByRole('button', { name: 'Remove Work laptop' });
		await expect.element(removeThisComputer).not.toBeInTheDocument();
	});

	it('also makes a new encryption key unless the user turns that off', async () => {
		const { madeNewKey } = await openDevices();
		await removeLostPhone().click();
		await expect.element(newKeySwitch()).toBeChecked();
		await confirmRemoval().click();
		await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
		expect(vi.mocked(removeUserDevice).mock.lastCall?.[1]).toBe('lost-phone');
		expect(madeNewKey()).toBe(true);
	});

	it('removes the device first, so it never hears about the new key', async () => {
		const { madeNewKey } = await openDevices();
		let hadNewKeyWhenRemoved: boolean | undefined;
		vi.mocked(removeUserDevice).mockImplementation(async () => {
			hadNewKeyWhenRemoved = madeNewKey();
		});
		await removeLostPhone().click();
		await confirmRemoval().click();
		await expect.poll(madeNewKey).toBe(true);
		expect(hadNewKeyWhenRemoved).toBe(false);
	});

	it('keeps the encryption key when asked to', async () => {
		const { madeNewKey } = await openDevices();
		await removeLostPhone().click();
		await newKeySwitch().click();
		await confirmRemoval().click();
		await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
		expect(removeUserDevice).toHaveBeenCalledOnce();
		expect(madeNewKey()).toBe(false);
	});

	it("doesn't offer a new key for a device without the current one", async () => {
		await openDevices({ ...lostPhone, syncKeyState: 'none' });
		await removeLostPhone().click();
		await expect.element(confirmRemoval()).toBeVisible();
		await expect.element(newKeySwitch()).not.toBeInTheDocument();
	});

	it('stays open and says why when the server refuses', async () => {
		vi.mocked(removeUserDevice).mockRejectedValue(new Error('Could not remove the device (500)'));
		const { madeNewKey } = await openDevices();
		await removeLostPhone().click();
		await confirmRemoval().click();
		await expect.element(page.getByText('Could not remove the device (500)')).toBeVisible();
		expect(madeNewKey()).toBe(false);
	});
});
