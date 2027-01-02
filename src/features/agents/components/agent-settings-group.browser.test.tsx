import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import '@/main.css';
import { allowAgentsSetting } from '@/features/agents/settings/allow-agents-setting';
import { CommandLineSettingsGroup } from '@/features/command-line/components/command-line-settings-group';
import { allowMxbSetting } from '@/features/command-line/settings/allow-mxb-setting';
import { readStoredSetting } from '@/features/preferences/lib/stored-setting';
import { installFakeTauri } from '@/test/browser/fake-tauri';
import { AgentSettingsGroup } from './agent-settings-group';

const mxbSwitch = () => page.getByRole('switch', { name: 'Allow the mxb command' });
const agentsSwitch = () => page.getByRole('switch', { name: 'Let agents use Mexboard' });

async function openSettings(savedSettings = {}) {
	installFakeTauri(savedSettings);
	await render(
		<QueryClientProvider client={new QueryClient()}>
			<CommandLineSettingsGroup />
			<AgentSettingsGroup />
		</QueryClientProvider>,
	);
}

it('keeps mxb off until the person allows it, and remembers that they did', async () => {
	await openSettings();
	await expect.element(mxbSwitch()).not.toBeChecked();
	await mxbSwitch().click();
	await expect.element(mxbSwitch()).toBeChecked();
	await expect.poll(() => readStoredSetting(allowMxbSetting)).toBe(true);
});

it('unlocks the agents switch once mxb is allowed', async () => {
	await openSettings();
	await expect.element(agentsSwitch()).toHaveAttribute('aria-disabled', 'true');
	await mxbSwitch().click();
	await agentsSwitch().click();
	await expect.poll(() => readStoredSetting(allowAgentsSetting)).toBe(true);
});

it('keeps the choice about agents while mxb is off', async () => {
	await openSettings({ agentsAllowed: true });
	await expect
		.element(page.getByText('Has no effect until you allow the mxb command, above'))
		.toBeVisible();
	await expect.element(agentsSwitch()).toBeChecked();
});
