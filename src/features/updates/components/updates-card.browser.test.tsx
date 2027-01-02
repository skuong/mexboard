import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { mockIPC } from '@tauri-apps/api/mocks';
import { beforeEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import '@/main.css';
import { useAppUpdateStore } from '@/features/updates/stores/app-update-store';
import { UpdatesCard } from './updates-card';

const CHECK_FOR_UPDATE = 'plugin:updater|check';

async function showUpdates({ isMicrosoftStoreVersion }: { isMicrosoftStoreVersion: boolean }) {
	const calls: string[] = [];
	const openedUrls: unknown[] = [];
	mockIPC((command, payload) => {
		calls.push(command);
		if (command === 'is_microsoft_store_version') return isMicrosoftStoreVersion;
		if (command === 'plugin:app|version') return '1.46.0';
		if (command === 'plugin:opener|open_url') {
			openedUrls.push((payload as { url: string }).url);
		}
		return null;
	});
	await render(
		<QueryClientProvider client={new QueryClient()}>
			<UpdatesCard />
		</QueryClientProvider>,
	);
	return { calls, openedUrls };
}

describe('updates in About', () => {
	beforeEach(() => useAppUpdateStore.setState(useAppUpdateStore.getInitialState()));

	it('leaves updates to the Microsoft Store in the version that came from there', async () => {
		const { calls, openedUrls } = await showUpdates({ isMicrosoftStoreVersion: true });
		await expect.element(page.getByText('Mexboard 1.46.0')).toBeVisible();
		await page.getByRole('button', { name: 'Open Microsoft Store' }).click();
		await expect.poll(() => openedUrls).toEqual(['ms-windows-store://downloadsandupdates']);
		expect(calls).not.toContain(CHECK_FOR_UPDATE);
	});

	it('looks for updates itself in the version downloaded from the website', async () => {
		const { calls } = await showUpdates({ isMicrosoftStoreVersion: false });
		await expect.element(page.getByText("You're on the latest version.")).toBeVisible();
		expect(calls).toContain(CHECK_FOR_UPDATE);
	});
});
