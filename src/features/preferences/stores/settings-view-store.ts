import { create } from 'zustand';

export type SettingsSection = 'general' | 'cloud' | 'shortcuts' | 'about';

/** A page inside the Cloud section that opens from one of its rows. */
export type CloudPage = 'overview' | 'encryption';

type SettingsViewState = {
	section: SettingsSection;
	cloudPage: CloudPage;
	openSection: (section: SettingsSection) => void;
	openCloudPage: (page: CloudPage) => void;
};

/** Which part of Settings is showing. It is kept, so Settings reopens where the user left it. */
export const useSettingsViewStore = create<SettingsViewState>()((set) => ({
	section: 'general',
	cloudPage: 'overview',
	openSection: (section) => set({ section, cloudPage: 'overview' }),
	openCloudPage: (cloudPage) => set({ cloudPage }),
}));
