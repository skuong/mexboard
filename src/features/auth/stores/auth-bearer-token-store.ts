import { create } from 'zustand';
import { commands } from '@/bindings';

type AuthBearerTokenState = {
	token: string | null;
	hydrated: boolean;
	hydrate: () => Promise<void>;
	set: (token: string) => Promise<void>;
	clear: () => Promise<void>;
};

export const useAuthBearerTokenStore = create<AuthBearerTokenState>()((set) => ({
	token: null,
	hydrated: false,

	hydrate: async () => {
		const saved = await commands.getSessionToken();
		if (saved.status === 'error') console.error('Could not read the saved sign-in:', saved.error);
		set({ token: saved.status === 'ok' ? saved.data : null, hydrated: true });
	},

	// The session works even if saving fails, until Mexboard quits.
	set: async (token) => {
		set({ token });
		const saved = await commands.saveSessionToken(token);
		if (saved.status === 'error') console.error('Could not save the sign-in:', saved.error);
	},

	// Throws when the keyring still holds the token, which would sign this device in again at the next start.
	clear: async () => {
		set({ token: null, hydrated: false });
		const deleted = await commands.deleteSessionToken();
		if (deleted.status === 'error')
			throw new Error(`Could not forget the sign-in: ${deleted.error}`);
	},
}));

export const authBearerTokenStore = {
	get: () => useAuthBearerTokenStore.getState().token,
	set: (token: string) => useAuthBearerTokenStore.getState().set(token),
	clear: () => useAuthBearerTokenStore.getState().clear(),
	hydrate: () => useAuthBearerTokenStore.getState().hydrate(),
};
