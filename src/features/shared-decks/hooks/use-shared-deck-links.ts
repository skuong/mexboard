import { useNavigate } from '@tanstack/react-router';
import { useDeckLinks } from '@/features/deck-links/hooks/use-deck-links';
import type { TabValue } from '@/features/tab/lib/tab-catalog';
import { useTabSettingsStore } from '@/features/tab/stores/tab-settings-store';
import { useDrawingListViewStore } from '../stores/drawing-list-view-store';

async function showDrawingTab() {
	await useTabSettingsStore.getState().load();
	const { tabs, setTabShown } = useTabSettingsStore.getState();
	const isShown = tabs.some((tab) => tab.value === 'draw' && tab.isShown);
	if (!isShown) setTabShown('draw', true);
}

export function useSharedDeckLinks(openTab: (tab: TabValue) => void) {
	const navigate = useNavigate();
	useDeckLinks('shared', async () => {
		await showDrawingTab();
		useDrawingListViewStore.getState().setView('shared-with-me');
		openTab('draw');
		await navigate({ to: '/' });
	});
}
