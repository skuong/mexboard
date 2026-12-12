import { lazy, Suspense, useEffect } from 'react';
import { TabsContent } from '@/components/ui/tabs';
import { IconProviderPicker } from '@/features/icons/components/icon-provider-picker';
import { IconSearchBox } from '@/features/icons/components/icon-search-box';
import { useIconPreferencesStore } from '@/features/icons/stores/icon-preferences-store';
import { useRecentIconsStore } from '@/features/icons/stores/recent-icons-store';
import { SettingsSheet } from '@/features/preferences/components/settings-sheet';

// Each provider's icons load only when that provider is shown.
const LucideIconPane = lazy(() => import('@/features/icons/components/lucide-icon-pane'));
const ThesvgIconPane = lazy(() => import('@/features/icons/components/thesvg-icon-pane'));

export function IconsTabsContent() {
	return (
		<TabsContent value="icons" className="flex min-h-0 flex-col overflow-hidden data-hidden:hidden">
			<header className="flex items-center gap-2 px-4 pt-3 pb-3">
				<IconSearchBox className="flex-1 min-w-0" />
				<SettingsSheet />
			</header>

			<IconProviderPicker />

			<SelectedProviderPane />
		</TabsContent>
	);
}

function SelectedProviderPane() {
	const provider = useIconPreferencesStore((state) => state.provider);
	const hasLoadedSavedPreferences = useIconPreferencesStore(
		(state) => state.hasLoadedSavedPreferences,
	);
	const loadSavedPreferences = useIconPreferencesStore((state) => state.loadSavedPreferences);
	const loadSavedRecentIcons = useRecentIconsStore((state) => state.loadSavedRecentIcons);

	useEffect(() => {
		void loadSavedPreferences();
		void loadSavedRecentIcons();
	}, [loadSavedPreferences, loadSavedRecentIcons]);

	if (!hasLoadedSavedPreferences) return null;

	return (
		<Suspense
			fallback={
				<div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
					Loading icons…
				</div>
			}
		>
			{provider === 'lucide' ? <LucideIconPane /> : <ThesvgIconPane />}
		</Suspense>
	);
}
