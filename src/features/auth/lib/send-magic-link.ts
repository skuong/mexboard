import { authClient } from '@/features/auth/lib/better-auth-client';

/** Emails a link that signs this app in when opened. */
export async function sendMagicLink(email: string): Promise<void> {
	const { error } = await authClient.signIn.magicLink(
		{ email, callbackURL: `${import.meta.env.VITE_TAURI_APP_SCHEME}://api/auth/` },
		{ headers: { platform: 'desktop' } },
	);
	if (error) throw new Error(error.message ?? "Couldn't send the sign-in link");
}
