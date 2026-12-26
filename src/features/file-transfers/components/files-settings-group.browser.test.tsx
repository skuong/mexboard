import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import '@/main.css';
import { installFakeTauri } from '@/test/browser/fake-tauri';
import { useAutoDownloadSettingStore } from '../stores/auto-download-setting-store';
import { FilesSettingsGroup } from './files-settings-group';

const directSwitch = () =>
	page.getByRole('switch', { name: 'Receive directly on the same network' });
const automaticSwitch = () =>
	page.getByRole('switch', { name: 'Download small files automatically' });

async function openFilesSettings(savedSettings = {}) {
	installFakeTauri(savedSettings);
	await render(
		<QueryClientProvider client={new QueryClient()}>
			<FilesSettingsGroup />
		</QueryClientProvider>,
	);
}

describe('receiving files directly', () => {
	beforeEach(() => {
		useAutoDownloadSettingStore.setState(useAutoDownloadSettingStore.getInitialState(), true);
	});

	it('is on until the user turns it off', async () => {
		await openFilesSettings();
		await expect.element(directSwitch()).toBeChecked();
		await directSwitch().click();
		await expect.element(directSwitch()).not.toBeChecked();
	});

	it('remembers that it is off', async () => {
		await openFilesSettings({ receiveFilesDirectly: false });
		await expect.element(directSwitch()).not.toBeChecked();
	});

	it('needs automatic downloads', async () => {
		await openFilesSettings();
		await automaticSwitch().click();
		await expect.element(directSwitch()).toBeDisabled();
		await expect.element(directSwitch()).not.toBeChecked();
		await automaticSwitch().click();
		await expect.element(directSwitch()).toBeChecked();
	});
});
