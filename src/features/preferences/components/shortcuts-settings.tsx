import { Button } from '@/components/ui/button';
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
	useRefreshShortcutStatusOnPress();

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

			<PasteSetupNotes />
		</>
	);
}
