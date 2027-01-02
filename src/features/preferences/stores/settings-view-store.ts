import { create } from 'zustand';

export type SettingsSection = 'general' | 'cloud' | 'shortcuts' | 'about';

export type CloudPage = 'overview' | 'encryption' | 'delete-account';

export type ShortcutsPage = 'overview' | 'drawing';

type SettingsViewState = {
	section: SettingsSection;
	cloudPage: CloudPage;
	shortcutsPage: ShortcutsPage;
	openSection: (section: SettingsSection) => void;
	openCloudPage: (page: CloudPage) => void;
	openShortcutsPage: (page: ShortcutsPage) => void;
};

export const useSettingsViewStore = create<SettingsViewState>()((set) => ({
	section: 'general',
	cloudPage: 'overview',
	shortcutsPage: 'overview',
	openSection: (section) => set({ section, cloudPage: 'overview', shortcutsPage: 'overview' }),
	openCloudPage: (cloudPage) => set({ cloudPage }),
	openShortcutsPage: (shortcutsPage) => set({ shortcutsPage }),
}));
