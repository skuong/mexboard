import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import '@/main.css';
import type { OutgoingTransfer } from '@/bindings';
import { installFakeTauri } from '@/test/browser/fake-tauri';
import { OutgoingTransferCard } from './outgoing-transfer-card';

const transfer: OutgoingTransfer = {
	id: 't-1',
	toDeviceIds: ['phone'],
	files: [{ name: 'holiday.mp4', size: 43_000_000, mimeType: 'video/mp4' }],
	totalBytes: 43_000_000,
	sentBytes: 18_000_000,
	status: 'uploading',
	isDirect: false,
	deliveries: [],
	directFailures: [{ deviceId: 'phone', problem: 'vpn-on-phone' }],
	error: null,
	startedAt: 0,
};

async function showCard(change: Partial<OutgoingTransfer> = {}) {
	installFakeTauri();
	await render(
		<QueryClientProvider client={new QueryClient()}>
			<OutgoingTransferCard transfer={{ ...transfer, ...change }} />
		</QueryClientProvider>,
	);
}

describe('files that go through the server', () => {
	it('come with the reason while they are sent', async () => {
		await showCard();
		await expect.element(page.getByText(/^Going through the server, because/)).toBeVisible();
	});

	it('keep the reason once they are sent', async () => {
		await showCard({ status: 'sent' });
		await expect.element(page.getByText(/^Went through the server, because/)).toBeVisible();
	});

	it('have no reason to show when the phone gave none', async () => {
		await showCard({ directFailures: [] });
		await expect.element(page.getByText(/through the server/)).not.toBeInTheDocument();
	});
});
