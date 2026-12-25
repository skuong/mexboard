import { detectPlatform, type HotkeyChord } from '@tanstack/react-hotkeys';
import type { GlobalShortcutAction } from '@/bindings';

function getToggleWindowDefault(): HotkeyChord {
	switch (detectPlatform()) {
		case 'mac':
			return 'Shift+Meta+V';
		case 'windows':
			return 'Alt+Meta+V';
		default:
			return 'Meta+V';
	}
}

/**
 * Where a shortcut works: inside the Mexboard window, or in every app. `everywhere`
 * shortcuts are registered with the system by the Rust side.
 */
export type HotkeyGroup = 'window' | 'openTab' | 'everywhere';

export type HotkeyMeta = {
	label: string;
	defaultKey: HotkeyChord;
	group: HotkeyGroup;
	description?: string;
};

export const HOTKEY_META = {
	cycleTabs: { label: 'Cycle tabs', defaultKey: 'T', group: 'window' },
	search: { label: 'Focus search', defaultKey: '/', group: 'window' },
	selectNextClip: {
		label: 'Select next clip',
		defaultKey: 'J',
		group: 'window',
		description: 'The Down arrow works too.',
	},
	selectPreviousClip: {
		label: 'Select previous clip',
		defaultKey: 'K',
		group: 'window',
		description: 'The Up arrow works too.',
	},
	togglePreview: {
		label: 'Show or hide preview',
		defaultKey: 'Mod+Y',
		group: 'window',
		description:
			'Shows the selected clip in full beside the list. Space does the same in the list.',
	},
	togglePick: {
		label: 'Select several clips',
		defaultKey: 'X',
		group: 'window',
		description:
			'Adds or removes the clip you are on. Shift+Enter does the same, also in the search box.',
	},
	togglePin: {
		label: 'Pin or unpin clip',
		defaultKey: 'P',
		group: 'window',
		description: 'The selected clip, or the top one when none is selected.',
	},
	togglePinnedOnly: { label: 'Show only pinned clips', defaultKey: 'Shift+P', group: 'window' },
	openClipboardTab: { label: 'Open Clipboard', defaultKey: 'C', group: 'openTab' },
	openEmojiTab: { label: 'Open Emoji', defaultKey: 'E', group: 'openTab' },
	openGifTab: { label: 'Open GIFs', defaultKey: 'G', group: 'openTab' },
	openIconsTab: { label: 'Open Icons', defaultKey: 'I', group: 'openTab' },
	openDrawingTab: { label: 'Open Drawing', defaultKey: 'D', group: 'openTab' },
	openSettings: { label: 'Open Settings', defaultKey: 'S', group: 'openTab' },
	toggleWindowVisibility: {
		label: 'Toggle window visibility',
		defaultKey: getToggleWindowDefault(),
		group: 'everywhere',
	},
	pasteHistoryInOrder: {
		label: 'Paste history in order',
		// Control+Option+V on macOS. Must match DEFAULT_PASTE_IN_ORDER_ACCELERATOR in shortcuts.rs.
		defaultKey: 'Control+Alt+V',
		group: 'everywhere',
		description:
			'Each press pastes the next older item. Starts over when you copy something or after 10 seconds.',
	},
} satisfies Record<string, HotkeyMeta>;

export type HotkeyAction = keyof typeof HOTKEY_META;
export type HotkeyConfig = Record<HotkeyAction, HotkeyChord>;

export const HOTKEY_ACTIONS = Object.keys(HOTKEY_META) as HotkeyAction[];

export function getHotkeyMeta(action: HotkeyAction): HotkeyMeta {
	return HOTKEY_META[action];
}

export function getHotkeyActionsInGroup(group: HotkeyGroup): HotkeyAction[] {
	return HOTKEY_ACTIONS.filter((action) => getHotkeyMeta(action).group === group);
}

/** The action's id on the Rust side, or `null` for a shortcut that only works in Mexboard. */
export function toGlobalShortcutAction(action: HotkeyAction): GlobalShortcutAction | null {
	return getHotkeyMeta(action).group === 'everywhere' ? (action as GlobalShortcutAction) : null;
}

export function getDefaultHotkeys(): HotkeyConfig {
	return Object.fromEntries(
		HOTKEY_ACTIONS.map((action) => [action, getHotkeyMeta(action).defaultKey]),
	) as HotkeyConfig;
}
