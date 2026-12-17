import { load } from '@tauri-apps/plugin-store';
import { getTabDefinition, isTabValue, type TabValue } from '@/features/tab/lib/tab-catalog';

const SAVED_TABS_KEY = 'tabs';

/**
 * How the tab bar is saved in the settings file. Older versions wrote this
 * shape and still read it, so it is kept even though only `value` is used.
 */
type SavedTab = { label: string; value: TabValue; icon: string };

const LEGACY_ICON_NAMES: Record<TabValue, string> = {
	clipboard: 'copy',
	emoji: 'emoji',
	gif: 'gif',
	icons: 'icons',
	draw: 'draw',
};

/** The tabs shown in the tab bar, in order, or null if none were saved yet. */
export async function readSavedTabs(): Promise<TabValue[] | null> {
	const settingsStore = await load(import.meta.env.VITE_SETTINGS_FILE_NAME);
	const savedTabs = await settingsStore.get<SavedTab[]>(SAVED_TABS_KEY);
	if (!savedTabs?.length) return null;
	return savedTabs.map((tab) => tab.value).filter(isTabValue);
}

export async function writeSavedTabs(tabs: TabValue[]): Promise<void> {
	const savedTabs: SavedTab[] = tabs.map((value) => ({
		label: getTabDefinition(value).label,
		value,
		icon: LEGACY_ICON_NAMES[value],
	}));
	const settingsStore = await load(import.meta.env.VITE_SETTINGS_FILE_NAME);
	await settingsStore.set(SAVED_TABS_KEY, savedTabs);
	await settingsStore.save();
}
