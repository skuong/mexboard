import { create } from 'zustand';
import type { GlobalShortcutAction } from '@/bindings';

type PressedShortcutsState = {
	pressed: GlobalShortcutAction[];
	markPressed: (action: GlobalShortcutAction) => void;
};

export const usePressedShortcutsStore = create<PressedShortcutsState>()((set) => ({
	pressed: [],
	markPressed: (action) =>
		set(({ pressed }) => (pressed.includes(action) ? {} : { pressed: [...pressed, action] })),
}));
