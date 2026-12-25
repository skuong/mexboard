import { Button } from '@/components/ui/button';
import { DrawingKeysPage } from '@/features/drawing-shortcuts/change-keys/drawing-keys-page';
import { DrawingKeysSettingsGroup } from '@/features/drawing-shortcuts/change-keys/drawing-keys-settings-group';
import { useRefreshShortcutStatusOnPress } from '@/features/hotkey/hooks/use-global-shortcut-status';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';
import {
	getHotkeyActionsInGroup,
	type HotkeyAction,
	type HotkeyGroup,
	toGlobalShortcutAction,
} from '@/features/hotkey/hotkey-actions';
import { GlobalShortcutRow } from '@/features/preferences/components/global-shortcut-row';
import { HotkeyRow } from '@/features/preferences/components/hotkey-row';
import { PasteSetupNotes } from '@/features/preferences/components/paste-setup-notes';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { useSettingsViewStore } from '@/features/preferences/stores/settings-view-store';

const GROUPS: { group: HotkeyGroup; title: string; footer: string }[] = [
	{
		group: 'window',
		title: 'In Mexboard',
		footer: 'Click a shortcut, then press the new keys. Escape cancels.',
	},
	{ group: 'openTab', title: 'Tabs', footer: "A hidden tab's shortcut does nothing." },
	{ group: 'everywhere', title: 'In every app', footer: 'These work while Mexboard is hidden.' },
];

function ShortcutRow({ action }: { action: HotkeyAction }) {
	const globalAction = toGlobalShortcutAction(action);
	if (globalAction) return <GlobalShortcutRow action={globalAction} />;
	return <HotkeyRow action={action} />;
}

export function ShortcutsSettings() {
	const { resetAll } = useHotkeysConfig();
	const shortcutsPage = useSettingsViewStore((state) => state.shortcutsPage);
	useRefreshShortcutStatusOnPress();
	if (shortcutsPage === 'drawing') return <DrawingKeysPage />;

	return (
		<>
			{GROUPS.map(({ group, title, footer }) => (
				<SettingsGroup key={group} title={title} footer={footer}>
					{getHotkeyActionsInGroup(group).map((action) => (
						<ShortcutRow key={action} action={action} />
					))}
				</SettingsGroup>
			))}

			<Button variant="outline" size="sm" onClick={resetAll} className="self-start cursor-pointer">
				Reset all shortcuts
			</Button>

			<DrawingKeysSettingsGroup />

			<PasteSetupNotes />
		</>
	);
}
