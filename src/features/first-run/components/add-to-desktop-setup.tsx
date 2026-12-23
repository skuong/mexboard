import { type HotkeyChord, useFormatForDisplay } from '@tanstack/react-hotkeys';
import { useState } from 'react';
import type { GlobalShortcutAction, GlobalShortcutStatus } from '@/bindings';
import { Button } from '@/components/ui/button';
import { ManualShortcutSteps } from '@/features/first-run/components/manual-shortcut-steps';
import { PressStatus } from '@/features/first-run/components/press-status';
import { RecordKeysButton } from '@/features/hotkey/components/record-keys-button';
import { TakeKeysOffer } from '@/features/hotkey/components/take-keys-offer';
import { useAddDesktopShortcut } from '@/features/hotkey/hooks/use-add-desktop-shortcut';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';
import type { DesktopShortcutPage } from '@/features/hotkey/lib/desktop-shortcut-pages';

/** On COSMIC and older GNOME, Mexboard adds the shortcut to the desktop's settings when asked. */
export function AddToDesktopSetup({
	action,
	status,
	page,
}: {
	action: GlobalShortcutAction;
	status: GlobalShortcutStatus;
	page: DesktopShortcutPage;
}) {
	const formatForDisplay = useFormatForDisplay();
	const { hotkeys } = useHotkeysConfig();
	const addShortcut = useAddDesktopShortcut();
	const [isDoingItThemselves, setIsDoingItThemselves] = useState(false);
	const addedKeys = status.keys as HotkeyChord | null;
	const suggestedKeys = hotkeys[action];

	const add = (keys: HotkeyChord) => addShortcut.mutate({ action, keys });
	const takeKeysAndAdd = () => {
		const refusedKeys = addShortcut.variables?.keys;
		if (refusedKeys) addShortcut.mutate({ action, keys: refusedKeys, takeKeys: true });
	};

	if (addedKeys) {
		return (
			<div className="flex flex-col gap-3">
				<p className="text-sm text-muted-foreground">
					{page.desktopName} runs Mexboard when you press <b>{formatForDisplay(addedKeys)}</b>.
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
			<TakeKeysOffer error={addShortcut.error} onTakeKeys={takeKeysAndAdd} />
			<div className="flex justify-between">
				<RecordKeysButton label="Use other keys" onRecord={add} />
				<Button variant="ghost" size="sm" onClick={() => setIsDoingItThemselves((is) => !is)}>
					I&apos;ll do it myself
				</Button>
			</div>
			{isDoingItThemselves && status.desktopCommand && (
				<ManualShortcutSteps command={status.desktopCommand} settingsPath={page.settingsPath} />
			)}
		</div>
	);
}
