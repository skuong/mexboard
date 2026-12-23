import type { GlobalShortcutAction } from '@/bindings';
import { useGlobalShortcutStatus } from '@/features/hotkey/hooks/use-global-shortcut-status';
import { getHotkeyMeta } from '@/features/hotkey/hotkey-actions';
import { describeLastUsed } from '@/features/hotkey/lib/describe-last-used';
import { CopyableCommand } from '@/features/preferences/components/copyable-command';
import { cn } from '@/lib/utils';

/**
 * A shortcut that the desktop's keyboard settings run, as on Wayland. Mexboard can't
 * see its keys, so the row shows the command to bind and whether a press has come through.
 */
export function DesktopShortcutRow({ action }: { action: GlobalShortcutAction }) {
	const { label } = getHotkeyMeta(action);
	const { data: status } = useGlobalShortcutStatus(action);
	const lastUsedOn = status?.lastUsedOn;

	return (
		<div className="flex flex-col gap-2 px-3 py-2.5">
			<div className="flex items-baseline justify-between gap-3">
				<span className="text-sm">{label}</span>
				<span className={cn('text-xs', lastUsedOn ? 'text-primary' : 'text-muted-foreground')}>
					{lastUsedOn ? `Works, last used ${describeLastUsed(lastUsedOn)}` : 'Not set up yet'}
				</span>
			</div>
			<span className="text-xs text-muted-foreground">
				Add a shortcut in your desktop&apos;s keyboard settings that runs:
			</span>
			{status?.desktopCommand && <CopyableCommand command={status.desktopCommand} />}
		</div>
	);
}
