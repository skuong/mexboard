import type { GlobalShortcutStatus } from '@/bindings';
import { describeLastUsed } from '@/features/hotkey/lib/describe-last-used';
import { cn } from '@/lib/utils';

/**
 * Whether a desktop's shortcut works. A press reaching Mexboard is the only sign,
 * unless the press then did nothing, as when a paste didn't go through.
 */
export function DesktopShortcutHealth({ status }: { status: GlobalShortcutStatus | undefined }) {
	const failure = status?.lastPressFailure;
	if (failure) {
		return (
			<span className="text-xs text-amber-700 dark:text-amber-400">
				Reaches Mexboard, but nothing was pasted. {failure}.
			</span>
		);
	}

	const lastUsedOn = status?.lastUsedOn;
	return (
		<span
			className={cn(
				'text-xs',
				lastUsedOn ? 'text-emerald-700 dark:text-emerald-400' : 'text-muted-foreground',
			)}
		>
			{lastUsedOn ? `Works, last used ${describeLastUsed(lastUsedOn)}` : 'Not set up yet'}
		</span>
	);
}
