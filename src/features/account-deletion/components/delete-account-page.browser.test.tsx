import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { endSignInHere } from '@/features/auth/lib/sign-out';
import { useLeftAccountStore } from '@/features/auth/stores/left-account-store';
import { deleteAccountOnServer, emailDeletionCode } from '../lib/account-deletion-api';
import { DeleteAccountPage } from './delete-account-page';
import '@/main.css';

const plan = vi.hoisted(() => ({ amount: 0 }));
vi.mock('@/features/auth/lib/better-auth-client', () => ({
	authClient: { useSession: () => ({ data: { user: { email: 'ada@mail.example' } } }) },
}));
vi.mock('@/features/auth/lib/sign-out', () => ({ endSignInHere: vi.fn() }));
vi.mock('@/features/sync-encryption/hooks/use-sync-server', () => ({
	useSyncServer: () => ({ apiBaseUrl: 'https://api.example', sessionToken: 'token' }),
}));
vi.mock('@/features/subscription/hooks/use-customer-state', () => ({
	useCustomerState: () => ({ data: { activeSubscriptions: [plan] } }),
}));
vi.mock('../lib/account-deletion-api', () => ({
	emailDeletionCode: vi.fn(async () => null),
	deleteAccountOnServer: vi.fn(async () => null),
}));

const button = (name: string) => page.getByRole('button', { name });

const openPage = () =>
	render(
		<QueryClientProvider client={new QueryClient()}>
			<div className="flex w-[420px] flex-col gap-4 p-4">
				<DeleteAccountPage />
			</div>
		</QueryClientProvider>,
	);

describe('deleting the account', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		plan.amount = 0;
		useLeftAccountStore.getState().dismiss();
	});

	it('deletes only after the code from the email, then signs out here and says so', async () => {
		await openPage();
		await userEvent.click(button('Email me a code'));
		expect(emailDeletionCode).toHaveBeenCalledOnce();
		await expect.element(button('Delete my account')).toBeDisabled();

		await userEvent.fill(page.getByRole('textbox', { name: '6-digit code' }), '482 913');
		await userEvent.click(button('Delete my account'));

		await expect.poll(() => useLeftAccountStore.getState().reason).toBe('account-deleted-here');
		expect(vi.mocked(deleteAccountOnServer).mock.lastCall?.[1]).toBe('482913');
		expect(endSignInHere).toHaveBeenCalledOnce();
	});

	it("shows the server's reason and stays signed in when nothing was deleted", async () => {
		vi.mocked(deleteAccountOnServer).mockRejectedValueOnce(new Error('That code is wrong.'));
		await openPage();
		await userEvent.click(button('Email me a code'));
		await userEvent.fill(page.getByRole('textbox', { name: '6-digit code' }), '000000');
		await userEvent.click(button('Delete my account'));

		await expect.element(page.getByRole('alert')).toHaveTextContent('That code is wrong.');
		expect(endSignInHere).not.toHaveBeenCalled();
	});

	it('warns about the paid time only someone on Focus loses', async () => {
		await openPage();
		await expect.element(page.getByText(/Focus ends now/)).not.toBeInTheDocument();

		plan.amount = 99;
		await openPage();
		await expect.element(page.getByText(/Focus ends now/)).toBeVisible();
	});
});
