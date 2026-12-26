import { focusManager, type QueryClient } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { hasUnfinishedWork } from '@/features/hidden-refresh/lib/has-unfinished-work';

const REFRESH_AFTER_HIDDEN_MS = 5 * 60 * 1000;

/**
 * Starts the main window's page over once it has been hidden for a while, so
 * the memory that tabs and pictures used isn't held until Mexboard quits.
 */
export function refreshWhileHidden(queryClient: QueryClient) {
	let refreshTimer: ReturnType<typeof setTimeout> | undefined;

	return focusManager.subscribe((isWindowFocused) => {
		clearTimeout(refreshTimer);
		if (isWindowFocused) return;
		refreshTimer = setTimeout(() => {
			if (!hasUnfinishedWork(queryClient)) void commands.refreshHiddenWindow();
		}, REFRESH_AFTER_HIDDEN_MS);
	});
}
