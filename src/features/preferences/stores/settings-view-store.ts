import { create } from 'zustand';

export type SettingsSection = 'general' | 'cloud' | 'shortcuts' | 'about';

/** A page inside the Cloud section that opens from one of its rows. */
export type CloudPage = 'overview' | 'encryption';

/** A page inside the Shortcuts section that opens from one of its rows. */
export type ShortcutsPage = 'overview' | 'drawing';

type SettingsViewState = {
	section: SettingsSection;
	cloudPage: CloudPage;
	shortcutsPage: ShortcutsPage;
	openSection: (section: SettingsSection) => void;
	openCloudPage: (page: CloudPage) => void;
	openShortcutsPage: (page: ShortcutsPage) => void;
};

/** Which part of Settings is showing. It is kept, so Settings reopens where the user left it. */
export const useSettingsViewStore = create<SettingsViewState>()((set) => ({
	section: 'general',
	cloudPage: 'overview',
	shortcutsPage: 'overview',
	openSection: (section) => set({ section, cloudPage: 'overview', shortcutsPage: 'overview' }),
	openCloudPage: (cloudPage) => set({ cloudPage }),
	openShortcutsPage: (shortcutsPage) => set({ shortcutsPage }),
}));
