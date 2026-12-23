import { useMutation, useQueryClient } from '@tanstack/react-query';
import { commands, type GlobalShortcutAction } from '@/bindings';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';

/** Why the desktop didn't take the keys, and whether its own shortcut can give them up. */
export class AddDesktopShortcutError extends Error {
	constructor(
		message: string,
		readonly canTakeKeys: boolean,
	) {
		super(message);
	}
}

type AddDesktopShortcut = {
	action: GlobalShortcutAction;
	keys: string;
	/** Only after the user agreed that the desktop's own shortcut gives these keys up. */
	takeKeys?: boolean;
};

async function addDesktopShortcut({ action, keys, takeKeys = false }: AddDesktopShortcut) {
	const result = await commands.addDesktopShortcut(action, keys, takeKeys);
	if (result.status === 'error') {
		throw new AddDesktopShortcutError(result.error.message, result.error.canTakeKeys);
	}
}

/** Adds the shortcut to the desktop's own keyboard settings, as on COSMIC and older GNOME. */
export function useAddDesktopShortcut() {
	const queryClient = useQueryClient();
	return useMutation<void, AddDesktopShortcutError, AddDesktopShortcut>({
		mutationFn: addDesktopShortcut,
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: [QUERY_KEY.GLOBAL_SHORTCUT_STATUS] }),
	});
}
