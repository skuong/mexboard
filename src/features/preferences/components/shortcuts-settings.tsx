import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';
import { HOTKEY_ACTIONS, type HotkeyAction } from '@/features/hotkey/hotkey-actions';
import { HotkeyRow } from '@/features/preferences/components/hotkey-row';
import { PasteSetupNotes } from '@/features/preferences/components/paste-setup-notes';
import { SettingsGroup } from '@/features/preferences/components/settings-group';

export function ShortcutsSettings() {
	const { hotkeys, setHotkey, resetHotkey, resetAll, error, clearError } = useHotkeysConfig();
	const [recordingAction, setRecordingAction] = useState<HotkeyAction | null>(null);

	return (
		<>
			<SettingsGroup
				title="Keyboard shortcuts"
				footer={
					error ? (
						<span role="alert" className="text-destructive">
							{error.message}
						</span>
					) : (
						'Click a shortcut, then press the new keys.'
					)
				}
			>
				{HOTKEY_ACTIONS.map((action) => (
					<HotkeyRow
						key={action}
						action={action}
						hotkey={hotkeys[action]}
						isRecording={recordingAction === action}
						onStartRecording={() => {
							clearError();
							setRecordingAction(action);
						}}
						onStopRecording={() => setRecordingAction(null)}
						onSetHotkey={setHotkey}
						onResetHotkey={resetHotkey}
					/>
				))}
			</SettingsGroup>

			<Button variant="outline" size="sm" onClick={resetAll} className="self-start cursor-pointer">
				Reset all shortcuts
			</Button>

			<PasteSetupNotes />
		</>
	);
}
