import { load } from '@tauri-apps/plugin-store';
import { create } from 'zustand';

const SETTING_KEY = 'syncConnectAutomatically';

type AutoConnectSettingState = {
	/** On by default: the app connects to sync whenever the user is signed in. */
	connectAutomatically: boolean;
	loaded: boolean;
	load: () => Promise<void>;
	setConnectAutomatically: (value: boolean) => void;
};

export const useAutoConnectSettingStore = create<AutoConnectSettingState>()((set) => ({
	connectAutomatically: true,
	loaded: false,

	load: async () => {
		const store = await load(import.meta.env.VITE_SETTINGS_FILE_NAME);
		const saved = await store.get<boolean>(SETTING_KEY);
		set({ connectAutomatically: saved ?? true, loaded: true });
	},

	setConnectAutomatically: (value) => {
		set({ connectAutomatically: value });
		void (async () => {
			const store = await load(import.meta.env.VITE_SETTINGS_FILE_NAME);
			await store.set(SETTING_KEY, value);
			await store.save();
		})().catch(() => undefined);
	},
}));
