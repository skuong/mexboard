import { Button } from '@/components/ui/button';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';
import { getHotkeyActionsInGroup, type HotkeyGroup } from '@/features/hotkey/hotkey-actions';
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

export function ShortcutsSettings() {
	const { resetAll } = useHotkeysConfig();

	return (
		<>
			{GROUPS.map(({ group, title, footer }) => (
				<SettingsGroup key={group} title={title} footer={footer}>
					{getHotkeyActionsInGroup(group).map((action) => (
						<HotkeyRow key={action} action={action} />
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
