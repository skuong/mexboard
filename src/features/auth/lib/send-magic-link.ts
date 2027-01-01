import { authClient } from '@/features/auth/lib/better-auth-client';

type MagicLinkRequest = { email: string; hasAgreedToLegalPages: boolean };

export async function sendMagicLink(person: MagicLinkRequest): Promise<void> {
	const request = {
		...person,
		callbackURL: `${import.meta.env.VITE_TAURI_APP_SCHEME}://api/auth/`,
	};
	const { error } = await authClient.signIn.magicLink(request, {
		headers: { platform: 'desktop' },
	});
	if (error) throw new Error(error.message ?? "Couldn't send the sign-in link");
}
