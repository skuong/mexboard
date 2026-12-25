import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { create } from 'zustand';
import type { ToolCommandId } from './tools';

type ActiveTool = Parameters<ExcalidrawImperativeAPI['setActiveTool']>[0];

/** A key let go sooner than this was a tap, even if the stroke had already begun. */
const SHORTEST_HOLD_MS = 300;

type Borrowed = {
	command: ToolCommandId;
	/** The place of the key held for it, such as `KeyE`. */
	code: string;
	pressedAt: number;
	giveBack: ActiveTool;
	used: boolean;
};

/** The tool whose key is down now, and the one to go back to. */
export const useBorrowedToolStore = create<{ borrowed: Borrowed | null }>()(() => ({
	borrowed: null,
}));

const setBorrowed = (borrowed: Borrowed | null) => useBorrowedToolStore.setState({ borrowed });

export function startBorrowing(command: ToolCommandId, code: string, giveBack: ActiveTool) {
	setBorrowed({ command, code, giveBack, pressedAt: performance.now(), used: false });
}

export function markBorrowedToolUsed() {
	const { borrowed } = useBorrowedToolStore.getState();
	if (borrowed) setBorrowed({ ...borrowed, used: true });
}

/**
 * Ends the loan when its key is let go, and returns the tool to go back to. A
 * quick tap, or a hold that drew nothing, keeps the new tool, so nobody loses
 * a tool they meant to pick.
 */
export function finishBorrowing(code: string): ActiveTool | null {
	const { borrowed } = useBorrowedToolStore.getState();
	if (borrowed?.code !== code) return null;
	setBorrowed(null);
	const wasHeld = performance.now() - borrowed.pressedAt >= SHORTEST_HOLD_MS;
	return borrowed.used && wasHeld ? borrowed.giveBack : null;
}
