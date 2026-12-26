import { Clipboard, ImagePlay, type LucideIcon, PenTool, Shapes, Smile } from 'lucide-react';
import type { HotkeyAction } from '@/features/hotkey/hotkey-actions';

export type TabValue = 'clipboard' | 'emoji' | 'gif' | 'icons' | 'draw';

export type TabDefinition = {
	value: TabValue;
	label: string;
	description: string;
	Icon: LucideIcon;
	/** The shortcut that opens this tab. */
	hotkeyAction: HotkeyAction;
};

/** The tab that is always shown, so the window never has nothing to open. */
export const ALWAYS_ON_TAB: TabValue = 'clipboard';

/** Every tab Mexboard can show, in the order a new user sees them. */
export const TAB_CATALOG: readonly TabDefinition[] = [
	{
		value: 'clipboard',
		label: 'Clipboard',
		description: 'What you copied',
		Icon: Clipboard,
		hotkeyAction: 'openClipboardTab',
	},
	{
		value: 'emoji',
		label: 'Emoji',
		description: 'Search and paste emoji',
		Icon: Smile,
		hotkeyAction: 'openEmojiTab',
	},
	{
		value: 'gif',
		label: 'GIFs',
		description: 'GIFs from KLIPY',
		Icon: ImagePlay,
		hotkeyAction: 'openGifTab',
	},
	{
		value: 'icons',
		label: 'Icons',
		description: 'SVG icons and brand logos',
		Icon: Shapes,
		hotkeyAction: 'openIconsTab',
	},
	{
		value: 'draw',
		label: 'Drawing',
		description: 'Sketch with Excalidraw',
		Icon: PenTool,
		hotkeyAction: 'openDrawingTab',
	},
];

const TAB_BY_VALUE = new Map(TAB_CATALOG.map((tab) => [tab.value, tab]));

export function getTabDefinition(value: TabValue): TabDefinition {
	const tab = TAB_BY_VALUE.get(value);
	if (!tab) throw new Error(`Unknown tab: ${value}`);
	return tab;
}

export function isTabValue(value: unknown): value is TabValue {
	return typeof value === 'string' && TAB_BY_VALUE.has(value as TabValue);
}
