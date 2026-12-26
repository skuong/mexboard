import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { mockIPC } from '@tauri-apps/api/mocks';
import { expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import '@/main.css';
import type { MxbLinkStatus } from '@/bindings';
import { CommandLineSettingsGroup } from './command-line-settings-group';

const setUpButton = () => page.getByRole('button', { name: 'Set up…' });
const removeButton = () => page.getByRole('button', { name: 'Remove…' });

type FakeMac = {
	status: MxbLinkStatus | null;
	/** What closing the password prompt or typing the password leads to. */
	addLink?: () => MxbLinkStatus;
};

async function openCommandLineSettings({ status, addLink = () => 'ready' }: FakeMac) {
	mockIPC((command) => {
		if (command === 'mxb_link_status') return status;
		if (command === 'add_mxb_link') return addLink();
		if (command === 'remove_mxb_link') return 'notSetUp';
	});
	await render(
		<QueryClientProvider client={new QueryClient()}>
			<p>Settings</p>
			<CommandLineSettingsGroup />
		</QueryClientProvider>,
	);
}

it('sets up mxb and removes it again', async () => {
	await openCommandLineSettings({ status: 'notSetUp' });
	await setUpButton().click();
	await removeButton().click();
	await expect.element(setUpButton()).toBeVisible();
});

it('can be tried again after the password prompt is closed', async () => {
	await openCommandLineSettings({ status: 'notSetUp', addLink: () => 'notSetUp' });
	await setUpButton().click();
	await expect.element(setUpButton()).toBeEnabled();
});

it('shows why the Mac could not set it up', async () => {
	await openCommandLineSettings({
		status: 'notSetUp',
		addLink: () => {
			throw "Your Mac couldn't change /usr/local/bin/mxb";
		},
	});
	await setUpButton().click();
	await expect.element(page.getByText("Your Mac couldn't change", { exact: false })).toBeVisible();
});

it('offers no button while another program has the name', async () => {
	await openCommandLineSettings({ status: 'otherProgram' });
	await expect.element(page.getByText('Another program', { exact: false })).toBeVisible();
	await expect.element(setUpButton()).not.toBeInTheDocument();
});

it('is hidden where installing Mexboard is enough', async () => {
	await openCommandLineSettings({ status: null });
	await expect.element(page.getByText('Settings')).toBeVisible();
	await expect.element(page.getByText('Command line')).not.toBeInTheDocument();
});
