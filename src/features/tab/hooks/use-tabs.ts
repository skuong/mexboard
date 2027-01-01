import { useHotkey } from '@tanstack/react-hotkeys';
import { useEffect, useMemo, useState } from 'react';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';
import { useTabShortcuts } from '@/features/tab/hooks/use-tab-shortcuts';
import { ALWAYS_ON_TAB, type TabValue } from '@/features/tab/lib/tab-catalog';
import { useTabSettingsStore } from '@/features/tab/stores/tab-settings-store';

export function useTabs() {
	const tabSettings = useTabSettingsStore((state) => state.tabs);
	const loadTabSettings = useTabSettingsStore((state) => state.load);
	const [openTab, setOpenTab] = useState<TabValue>(ALWAYS_ON_TAB);
	const { hotkeys } = useHotkeysConfig();

	useEffect(() => {
		void loadTabSettings();
	}, [loadTabSettings]);

	const shownTabs = useMemo(
		() => tabSettings.filter((tab) => tab.isShown).map((tab) => tab.value),
		[tabSettings],
	);

	const activeTab = shownTabs.includes(openTab) ? openTab : ALWAYS_ON_TAB;

	useHotkey(
		hotkeys.cycleTabs,
		() => {
			const activeIndex = shownTabs.indexOf(activeTab);
			setOpenTab(shownTabs[(activeIndex + 1) % shownTabs.length] ?? ALWAYS_ON_TAB);
		},
		{ ignoreInputs: true },
	);
	useTabShortcuts(shownTabs, setOpenTab);

	return { shownTabs, activeTab, setActiveTab: setOpenTab };
}
