import { formatForDisplay, type HotkeyChord } from '@tanstack/react-hotkeys';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { load } from '@tauri-apps/plugin-store';
import { useCallback } from 'react';
import { commands } from '@/bindings';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';
import {
	getDefaultHotkeys,
	getHotkeyMeta,
	HOTKEY_ACTIONS,
	type HotkeyAction,
	type HotkeyConfig,
	toGlobalShortcutAction,
} from '@/features/hotkey/hotkey-actions';

function loadSettingsStore() {
	return load(import.meta.env.VITE_SETTINGS_FILE_NAME);
}

/** Saved shortcuts, each under its action's name (the Rust side reads the global ones there). */
async function loadHotkeys(): Promise<HotkeyConfig> {
	const store = await loadSettingsStore();
	const hotkeys = getDefaultHotkeys();
	for (const action of HOTKEY_ACTIONS) {
		const saved = await store.get<string>(action);
		if (typeof saved === 'string' && saved.length > 0) hotkeys[action] = saved as HotkeyChord;
	}
	return hotkeys;
}

async function saveHotkey({ action, hotkey }: { action: HotkeyAction; hotkey: HotkeyChord }) {
	const globalAction = toGlobalShortcutAction(action);
	if (globalAction) {
		// Register first, so a combo another app owns isn't saved.
		const result = await commands.setGlobalShortcut(globalAction, hotkey);
		if (result.status === 'error') {
			throw new Error(`${formatForDisplay(hotkey)} couldn't be used: ${result.error}`);
		}
	}
	const store = await loadSettingsStore();
	await store.set(action, hotkey);
	await store.save();
}

export function useHotkeysConfig() {
	const queryClient = useQueryClient();
	const { data } = useQuery({ queryKey: [QUERY_KEY.HOTKEYS], queryFn: loadHotkeys });
	const hotkeys = data ?? getDefaultHotkeys();

	const mutation = useMutation({
		mutationFn: saveHotkey,
		onSettled: () => {
			void queryClient.invalidateQueries({ queryKey: [QUERY_KEY.HOTKEYS] });
			void queryClient.invalidateQueries({ queryKey: [QUERY_KEY.GLOBAL_SHORTCUT_STATUS] });
		},
	});
	const { mutate } = mutation;

	const setHotkey = useCallback(
		(action: HotkeyAction, hotkey: HotkeyChord) => mutate({ action, hotkey }),
		[mutate],
	);

	const resetHotkey = useCallback(
		(action: HotkeyAction) => setHotkey(action, getHotkeyMeta(action).defaultKey),
		[setHotkey],
	);

	const resetAll = useCallback(() => {
		for (const action of HOTKEY_ACTIONS) {
			if (hotkeys[action] !== getHotkeyMeta(action).defaultKey) resetHotkey(action);
		}
	}, [hotkeys, resetHotkey]);

	return {
		hotkeys,
		setHotkey,
		resetHotkey,
		resetAll,
		error: mutation.error,
		clearError: mutation.reset,
	};
}
