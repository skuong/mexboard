import { DragDropProvider } from '@dnd-kit/react';
import { isSortable } from '@dnd-kit/react/sortable';
import { useFormatForDisplay } from '@tanstack/react-hotkeys';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SortableTabRow } from '@/features/preferences/components/sortable-tab-row';
import { useTabSettingsStore } from '@/features/tab/stores/tab-settings-store';

/** Which tabs the tab bar shows, in an order the user changes by dragging. */
export function TabsSettingsGroup() {
	const tabs = useTabSettingsStore((state) => state.tabs);
	const moveTab = useTabSettingsStore((state) => state.moveTab);
	const { hotkeys } = useHotkeysConfig();
	const formatForDisplay = useFormatForDisplay();

	return (
		<DragDropProvider
			onDragEnd={(event) => {
				const { source } = event.operation;
				if (event.canceled || !isSortable(source)) return;
				moveTab(source.initialIndex, source.index);
			}}
		>
			<SettingsGroup
				title="Tabs"
				footer={`Drag a shown tab to change the order. Press ${formatForDisplay(hotkeys.cycleTabs)} to move between tabs, or a tab's own key to open it.`}
			>
				{tabs.map((tab, index) => (
					<SortableTabRow key={tab.value} tab={tab} index={index} />
				))}
			</SettingsGroup>
		</DragDropProvider>
	);
}
