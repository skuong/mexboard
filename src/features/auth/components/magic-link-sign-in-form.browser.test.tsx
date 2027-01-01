import { beforeEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { authClient } from '@/features/auth/lib/better-auth-client';
import { MagicLinkSignInForm } from './magic-link-sign-in-form';
import '@/main.css';

vi.mock('@/features/auth/lib/better-auth-client', () => ({
	authClient: { signIn: { magicLink: vi.fn(async () => ({ error: null })) } },
}));

const EMAIL = 'ada@mail.example';
const agreement = () =>
	page.getByRole('switch', {
		name: /I agree to the Terms of use ?, Privacy policy and Slide library rules/,
	});
const sendButton = () => page.getByRole('button', { name: 'Send sign-in link' });
const requestLink = vi.mocked(authClient.signIn.magicLink);

describe('asking for a sign-in link', () => {
	const onLinkSent = vi.fn();

	beforeEach(async () => {
		vi.clearAllMocks();
		await render(<MagicLinkSignInForm onLinkSent={onLinkSent} />);
		await userEvent.fill(page.getByRole('textbox', { name: 'Email' }), EMAIL);
	});

	it('waits until the person agrees to all three legal pages', async () => {
		await expect.element(sendButton()).toBeDisabled();
		await userEvent.click(agreement());
		await expect.element(sendButton()).toBeEnabled();
	});

	it('tells the server that the person agreed', async () => {
		await userEvent.click(agreement());
		await userEvent.click(sendButton());
		await expect.poll(() => onLinkSent.mock.calls).toEqual([[EMAIL]]);
		expect(requestLink.mock.lastCall?.[0]).toMatchObject({
			email: EMAIL,
			hasAgreedToLegalPages: true,
		});
	});

	it("shows the server's reason when it refuses", async () => {
		requestLink.mockResolvedValueOnce({ error: { message: 'To make an account, agree' } } as never);
		await userEvent.click(agreement());
		await userEvent.click(sendButton());
		await expect.element(page.getByText('To make an account, agree')).toBeVisible();
		expect(onLinkSent).not.toHaveBeenCalled();
	});
});
