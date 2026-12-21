import { useHotkeys } from '@tanstack/react-hotkeys';
import { useNavigate } from '@tanstack/react-router';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';
import { getTabDefinition, type TabValue } from '@/features/tab/lib/tab-catalog';

/**
 * Each shown tab's own shortcut opens it, from Settings too. A hidden tab's
 * shortcut does nothing, so its key is free while the tab is hidden.
 */
export function useTabShortcuts(shownTabs: TabValue[], openTab: (tab: TabValue) => void) {
	const { hotkeys } = useHotkeysConfig();
	const navigate = useNavigate();

	useHotkeys(
		shownTabs.map((tab) => ({
			hotkey: hotkeys[getTabDefinition(tab).hotkeyAction],
			callback: () => {
				openTab(tab);
				void navigate({ to: '/' });
			},
		})),
	);
}
