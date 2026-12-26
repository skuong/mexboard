import { useFormatForAria, useFormatForDisplay } from '@tanstack/react-hotkeys';
import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';
import { OpenSettingsButton } from '@/features/preferences/components/open-settings-button';
import { getTabDefinition, type TabValue } from '@/features/tab/lib/tab-catalog';

/** The bar at the bottom of the window: one icon per shown tab, then the Settings button. */
export function TabStrip({ tabs }: { tabs: TabValue[] }) {
	const { hotkeys } = useHotkeysConfig();
	const formatForDisplay = useFormatForDisplay();
	const formatForAria = useFormatForAria();

	return (
		<div data-tauri-drag-region className="flex items-center gap-2 px-3 pb-3 select-none">
			<TabsList className="grid flex-1 auto-cols-fr grid-flow-col gap-1 bg-transparent p-0">
				{tabs.map((value) => {
					const { label, Icon, hotkeyAction } = getTabDefinition(value);
					const hotkey = hotkeys[hotkeyAction];
					return (
						<TabsTrigger
							key={value}
							value={value}
							aria-label={label}
							aria-keyshortcuts={formatForAria(hotkey)}
							title={`${label} (${formatForDisplay(hotkey)})`}
							className="h-full cursor-pointer rounded-3xl data-active:bg-foreground/8 dark:data-active:border-transparent dark:data-active:bg-foreground/10"
						>
							<Icon />
						</TabsTrigger>
					);
				})}
			</TabsList>

			<OpenSettingsButton />
		</div>
	);
}
