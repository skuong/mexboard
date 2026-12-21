import type { HotkeyChord } from '@tanstack/react-hotkeys';
import { describe, expect, it } from 'vitest';
import { getDefaultHotkeys } from '@/features/hotkey/hotkey-actions';
import { findHotkeyConflict } from '@/features/hotkey/lib/find-hotkey-conflict';

describe('findHotkeyConflict', () => {
	const hotkeys = getDefaultHotkeys();

	it('names the action that already uses the keys', () => {
		expect(findHotkeyConflict(hotkeys, 'openEmojiTab', 'C')).toBe('openClipboardTab');
	});

	it('lets an action keep its own keys', () => {
		expect(findHotkeyConflict(hotkeys, 'openClipboardTab', 'C')).toBeNull();
	});

	it('allows keys no action uses', () => {
		expect(findHotkeyConflict(hotkeys, 'openEmojiTab', 'Mod+E')).toBeNull();
	});

	it('treats the same keys written in another order as the same', () => {
		// Saved shortcuts are plain strings, so one may not be in the usual order.
		const reordered = 'Alt+Control+V' as HotkeyChord;
		expect(findHotkeyConflict(hotkeys, 'openSettings', reordered)).toBe('pasteHistoryInOrder');
	});
});

describe('default shortcuts', () => {
	it('give every action its own keys', () => {
		const hotkeys = getDefaultHotkeys();
		for (const [action, hotkey] of Object.entries(hotkeys)) {
			expect(findHotkeyConflict(hotkeys, action as keyof typeof hotkeys, hotkey)).toBeNull();
		}
	});
});
