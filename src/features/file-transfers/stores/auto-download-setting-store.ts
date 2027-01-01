import { load } from '@tauri-apps/plugin-store';
import { create } from 'zustand';

const SETTING_KEY = 'fileTransfersAutoDownloadSmall';

type AutoDownloadSettingState = {
	downloadsSmallFiles: boolean;
	load: () => Promise<void>;
	setDownloadsSmallFiles: (value: boolean) => void;
};

export const useAutoDownloadSettingStore = create<AutoDownloadSettingState>()((set) => ({
	downloadsSmallFiles: true,

	load: async () => {
		const store = await load(import.meta.env.VITE_SETTINGS_FILE_NAME);
		set({ downloadsSmallFiles: (await store.get<boolean>(SETTING_KEY)) ?? true });
	},

	setDownloadsSmallFiles: (value) => {
		set({ downloadsSmallFiles: value });
		void (async () => {
			const store = await load(import.meta.env.VITE_SETTINGS_FILE_NAME);
			await store.set(SETTING_KEY, value);
			await store.save();
		})().catch(() => undefined);
	},
}));
