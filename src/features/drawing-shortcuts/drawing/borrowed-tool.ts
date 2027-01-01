import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { create } from 'zustand';
import type { ToolCommandId } from './tools';

type ActiveTool = Parameters<ExcalidrawImperativeAPI['setActiveTool']>[0];

const SHORTEST_HOLD_MS = 300;

type Borrowed = {
	command: ToolCommandId;
	code: string;
	pressedAt: number;
	giveBack: ActiveTool;
	used: boolean;
};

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

export function finishBorrowing(code: string): ActiveTool | null {
	const { borrowed } = useBorrowedToolStore.getState();
	if (borrowed?.code !== code) return null;
	setBorrowed(null);
	const wasHeld = performance.now() - borrowed.pressedAt >= SHORTEST_HOLD_MS;
	return borrowed.used && wasHeld ? borrowed.giveBack : null;
}
