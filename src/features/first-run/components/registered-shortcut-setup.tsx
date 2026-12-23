import { type HotkeyChord, useFormatForDisplay } from '@tanstack/react-hotkeys';
import type { GlobalShortcutAction, GlobalShortcutStatus } from '@/bindings';
import { PressStatus } from '@/features/first-run/components/press-status';
import { RecordKeysButton } from '@/features/hotkey/components/record-keys-button';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';

/**
 * On Windows, macOS and X11, Mexboard registers the keys itself. The system says no when
 * another app has them, and then the user picks others.
 */
export function RegisteredShortcutSetup({
	action,
	status,
}: {
	action: GlobalShortcutAction;
	status: GlobalShortcutStatus;
}) {
	const formatForDisplay = useFormatForDisplay();
	const { setHotkey, error } = useHotkeysConfig();
	const keys = formatForDisplay((status.keys ?? '') as HotkeyChord);
	const pickKeys = (recorded: HotkeyChord) => setHotkey(action, recorded);

	return (
		<div className="flex flex-col gap-3">
			{status.isRegistered ? (
				<PressStatus action={action} keys={keys} />
			) : (
				<p role="alert" className="text-sm text-destructive">
					{keys} couldn&apos;t be set up, so another app probably uses it. Pick other keys.
				</p>
			)}
			{error && (
				<p role="alert" className="text-xs text-destructive">
					{error.message}
				</p>
			)}
			<RecordKeysButton
				label={status.isRegistered ? 'Use other keys' : 'Pick other keys'}
				onRecord={pickKeys}
			/>
		</div>
	);
}
