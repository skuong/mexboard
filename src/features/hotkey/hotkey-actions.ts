import type { HotkeyChord } from '@tanstack/react-hotkeys';
import type { GlobalShortcutAction } from '@/bindings';

function detectPlatform(): 'mac' | 'windows' | 'linux' {
	if (typeof navigator === 'undefined') return 'linux';
	const ua = navigator.userAgent;
	if (/Macintosh|Mac OS X/i.test(ua)) return 'mac';
	if (/Windows/i.test(ua)) return 'windows';
	return 'linux';
}

export const IS_MAC = detectPlatform() === 'mac';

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

type HotkeyMeta = {
	label: string;
	defaultKey: HotkeyChord;
	/** Works in every app, registered with the system by the Rust side. */
	isGlobal?: boolean;
	description?: string;
};

export const HOTKEY_META = {
	cycleTabs: { label: 'Cycle tabs', defaultKey: 'T' },
	search: { label: 'Focus search', defaultKey: '/' },
	toggleWindowVisibility: {
		label: 'Toggle window visibility',
		defaultKey: getToggleWindowDefault(),
		isGlobal: true,
	},
	pasteHistoryInOrder: {
		label: 'Paste history in order',
		// Control+Option+V on macOS. Must match DEFAULT_PASTE_IN_ORDER_ACCELERATOR in shortcuts.rs.
		defaultKey: 'Control+Alt+V',
		isGlobal: true,
		description:
			'Each press pastes the next older item. Starts over when you copy something or after 10 seconds.',
	},
} satisfies Record<string, HotkeyMeta>;

export type HotkeyAction = keyof typeof HOTKEY_META;
export type HotkeyConfig = Record<HotkeyAction, HotkeyChord>;

export const HOTKEY_ACTIONS = Object.keys(HOTKEY_META) as HotkeyAction[];

/** The action's id on the Rust side, or `null` for a shortcut that only works in Mexboard. */
export function toGlobalShortcutAction(action: HotkeyAction): GlobalShortcutAction | null {
	const meta: HotkeyMeta = HOTKEY_META[action];
	return meta.isGlobal ? (action as GlobalShortcutAction) : null;
}

export function getDefaultHotkeys(): HotkeyConfig {
	return Object.fromEntries(
		HOTKEY_ACTIONS.map((action) => [action, HOTKEY_META[action].defaultKey]),
	) as HotkeyConfig;
}
