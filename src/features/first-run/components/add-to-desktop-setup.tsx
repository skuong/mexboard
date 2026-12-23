import { type HotkeyChord, useFormatForDisplay } from '@tanstack/react-hotkeys';
import { useState } from 'react';
import type { GlobalShortcutAction, GlobalShortcutStatus } from '@/bindings';
import { Button } from '@/components/ui/button';
import { ManualShortcutSteps } from '@/features/first-run/components/manual-shortcut-steps';
import { PressStatus } from '@/features/first-run/components/press-status';
import { RecordKeysButton } from '@/features/hotkey/components/record-keys-button';
import { useAddDesktopShortcut } from '@/features/hotkey/hooks/use-add-desktop-shortcut';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';

const COSMIC_SHORTCUTS_PAGE =
	'Settings \u203a Input devices \u203a Keyboard \u203a Keyboard shortcuts \u203a Custom shortcuts';

/** On COSMIC, Mexboard adds the shortcut to COSMIC's own settings when the user asks. */
export function CosmicShortcutSetup({
	action,
	status,
}: {
	action: GlobalShortcutAction;
	status: GlobalShortcutStatus;
}) {
	const formatForDisplay = useFormatForDisplay();
	const { hotkeys } = useHotkeysConfig();
	const addShortcut = useAddDesktopShortcut();
	const [isDoingItThemselves, setIsDoingItThemselves] = useState(false);
	const addedKeys = status.keys as HotkeyChord | null;
	const suggestedKeys = hotkeys[action];

	const add = (keys: HotkeyChord) => addShortcut.mutate({ action, keys });

	if (addedKeys) {
		return (
			<div className="flex flex-col gap-3">
				<p className="text-sm text-muted-foreground">
					COSMIC runs Mexboard when you press <b>{formatForDisplay(addedKeys)}</b>.
				</p>
				<PressStatus action={action} keys={formatForDisplay(addedKeys)} />
				<RecordKeysButton label="Use other keys" onRecord={add} />
			</div>
		);
	}

	return (
		<div className="flex flex-col gap-3">
			<Button onClick={() => add(suggestedKeys)} disabled={addShortcut.isPending}>
				Add {formatForDisplay(suggestedKeys)} for me
			</Button>
			{addShortcut.error && (
				<p role="alert" className="text-xs text-destructive">
					{addShortcut.error.message}
				</p>
			)}
			<div className="flex justify-between">
				<RecordKeysButton label="Use other keys" onRecord={add} />
				<Button variant="ghost" size="sm" onClick={() => setIsDoingItThemselves((is) => !is)}>
					I&apos;ll do it myself
				</Button>
			</div>
			{isDoingItThemselves && status.desktopCommand && (
				<ManualShortcutSteps command={status.desktopCommand} settingsPath={COSMIC_SHORTCUTS_PAGE} />
			)}
		</div>
	);
}
