import { useNavigate } from '@tanstack/react-router';
import { useDeckLinks } from '@/features/deck-links/hooks/use-deck-links';
import type { TabValue } from '@/features/tab/lib/tab-catalog';
import { useTabSettingsStore } from '@/features/tab/stores/tab-settings-store';
import { useDrawingListViewStore } from '../stores/drawing-list-view-store';

/** The Drawing tab may be hidden in Settings, which would leave nowhere to show the slides. */
async function showDrawingTab() {
	// Read first: the link may have started the app, and saving then would drop the other tabs.
	await useTabSettingsStore.getState().load();
	const { tabs, setTabShown } = useTabSettingsStore.getState();
	const isShown = tabs.some((tab) => tab.value === 'draw' && tab.isShown);
	if (!isShown) setTabShown('draw', true);
}

/** Opens Shared with me when someone follows "Open in Mexboard" from an invite. */
export function useSharedDeckLinks(openTab: (tab: TabValue) => void) {
	const navigate = useNavigate();
	useDeckLinks('shared', async () => {
		await showDrawingTab();
		useDrawingListViewStore.getState().setView('shared-with-me');
		openTab('draw');
		await navigate({ to: '/' });
	});
}
