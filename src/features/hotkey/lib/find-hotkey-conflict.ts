import { areHotkeysEqual, type HotkeyChord } from '@tanstack/react-hotkeys';
import {
	HOTKEY_ACTIONS,
	type HotkeyAction,
	type HotkeyConfig,
} from '@/features/hotkey/hotkey-actions';

export function findHotkeyConflict(
	hotkeys: HotkeyConfig,
	action: HotkeyAction,
	hotkey: HotkeyChord,
): HotkeyAction | null {
	return (
		HOTKEY_ACTIONS.find((other) => other !== action && areHotkeysEqual(hotkeys[other], hotkey)) ??
		null
	);
}
