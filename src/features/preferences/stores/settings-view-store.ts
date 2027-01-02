import { create } from 'zustand';

export type SettingsSection = 'general' | 'cloud' | 'shortcuts' | 'about';

export type CloudPage = 'overview' | 'encryption' | 'delete-account';

export type ShortcutsPage = 'overview' | 'drawing';

export type AboutPage = 'overview' | 'licenses';

type SettingsViewState = {
	section: SettingsSection;
	cloudPage: CloudPage;
	shortcutsPage: ShortcutsPage;
	aboutPage: AboutPage;
	openSection: (section: SettingsSection) => void;
	openCloudPage: (page: CloudPage) => void;
	openShortcutsPage: (page: ShortcutsPage) => void;
	openAboutPage: (page: AboutPage) => void;
};

export const useSettingsViewStore = create<SettingsViewState>()((set) => ({
	section: 'general',
	cloudPage: 'overview',
	shortcutsPage: 'overview',
	aboutPage: 'overview',
	openSection: (section) =>
		set({ section, cloudPage: 'overview', shortcutsPage: 'overview', aboutPage: 'overview' }),
	openCloudPage: (cloudPage) => set({ cloudPage }),
	openShortcutsPage: (shortcutsPage) => set({ shortcutsPage }),
	openAboutPage: (aboutPage) => set({ aboutPage }),
}));
