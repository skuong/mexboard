import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import '@/main.css';
import { slideRulesSetting } from '@/features/agents/settings/slide-rules-setting';
import { readStoredSetting } from '@/features/preferences/lib/stored-setting';
import { installFakeTauri } from '@/test/browser/fake-tauri';
import { SlideRulesRow } from './slide-rules-row';

const rulesBox = () => page.getByRole('textbox', { name: 'Your rules for slides' });
const savedRules = () => readStoredSetting(slideRulesSetting);

async function showRow(savedSettings = {}) {
	installFakeTauri(savedSettings);
	return render(
		<QueryClientProvider client={new QueryClient()}>
			<SlideRulesRow />
		</QueryClientProvider>,
	);
}

describe('the slide rules in Settings', () => {
	it('shows the rules saved before', async () => {
		await showRow({ slideRules: 'Write in Khmer.' });
		await expect.element(rulesBox()).toHaveValue('Write in Khmer.');
	});

	it('saves what the user types without the spaces around it, soon after they stop', async () => {
		await showRow();
		await userEvent.type(rulesBox(), 'No icons. ');
		await expect.element(rulesBox()).toHaveValue('No icons. ');
		await expect.poll(savedRules).toBe('No icons.');
	});

	it('saves the last words when Settings closes right after typing', async () => {
		const row = await showRow();
		await userEvent.type(rulesBox(), 'Blue only');
		await row.unmount();
		await expect.poll(savedRules).toBe('Blue only');
	});
});
