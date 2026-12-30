import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import '@/main.css';
import { readStoredSetting } from '@/features/preferences/lib/stored-setting';
import { copyReceivedClipsSetting } from '@/features/sync/settings/copy-received-clips-setting';
import { installFakeTauri } from '@/test/browser/fake-tauri';
import { CopyReceivedClipsRow } from './copy-received-clips-row';

const copySwitch = () => page.getByRole('switch', { name: 'Copy clips from your other devices' });

async function showRow(savedSettings = {}) {
	installFakeTauri(savedSettings);
	await render(
		<QueryClientProvider client={new QueryClient()}>
			<CopyReceivedClipsRow />
		</QueryClientProvider>,
	);
}

describe('copying clips from other devices', () => {
	it('is on until the user turns it off', async () => {
		await showRow();
		await expect.element(copySwitch()).toBeChecked();
		await copySwitch().click();
		await expect.element(copySwitch()).not.toBeChecked();
		await expect.poll(() => readStoredSetting(copyReceivedClipsSetting)).toBe(false);
	});

	it('remembers that it is off', async () => {
		await showRow({ copyReceivedClips: false });
		await expect.element(copySwitch()).not.toBeChecked();
	});
});
