import { Button } from '@/components/ui/button';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';
import { HOTKEY_ACTIONS } from '@/features/hotkey/hotkey-actions';
import { HotkeyRow } from '@/features/preferences/components/hotkey-row';
import { PasteSetupNotes } from '@/features/preferences/components/paste-setup-notes';
import { SettingsGroup } from '@/features/preferences/components/settings-group';

export function ShortcutsSettings() {
	const { resetAll } = useHotkeysConfig();

	return (
		<>
			<SettingsGroup title="Keyboard shortcuts" footer="Click a shortcut, then press the new keys.">
				{HOTKEY_ACTIONS.map((action) => (
					<HotkeyRow key={action} action={action} />
				))}
			</SettingsGroup>

			<Button variant="outline" size="sm" onClick={resetAll} className="self-start cursor-pointer">
				Reset all shortcuts
			</Button>

			<PasteSetupNotes />
		</>
	);
}
