import { type HotkeyChord, useFormatForDisplay } from '@tanstack/react-hotkeys';
import type { GlobalShortcutAction } from '@/bindings';
import { Badge } from '@/components/ui/badge';
import { RecordKeysButton } from '@/features/hotkey/components/record-keys-button';
import { useAddDesktopShortcut } from '@/features/hotkey/hooks/use-add-desktop-shortcut';
import { useGlobalShortcutStatus } from '@/features/hotkey/hooks/use-global-shortcut-status';
import { getHotkeyMeta } from '@/features/hotkey/hotkey-actions';
import { describeLastUsed } from '@/features/hotkey/lib/describe-last-used';
import { CopyableCommand } from '@/features/preferences/components/copyable-command';
import { cn } from '@/lib/utils';

/**
 * A shortcut that the desktop's keyboard settings run, as on Wayland. On COSMIC,
 * Mexboard reads and changes its keys there. Elsewhere it shows the command to bind.
 * Either way, a press coming through is what shows that it works.
 */
export function DesktopShortcutRow({ action }: { action: GlobalShortcutAction }) {
	const { label } = getHotkeyMeta(action);
	const { data: status } = useGlobalShortcutStatus(action);
	const formatForDisplay = useFormatForDisplay();
	const addShortcut = useAddDesktopShortcut();
	const lastUsedOn = status?.lastUsedOn;
	const keys = status?.keys as HotkeyChord | null | undefined;
	const canChangeKeys = status?.desktopSetup === 'cosmic';

	return (
		<div className="flex flex-col gap-2 px-3 py-2.5">
			<div className="flex items-center justify-between gap-3">
				<div className="flex min-w-0 flex-col gap-0.5">
					<span className="text-sm">{label}</span>
					<span
						className={cn(
							'text-xs',
							lastUsedOn ? 'text-emerald-700 dark:text-emerald-400' : 'text-muted-foreground',
						)}
					>
						{lastUsedOn ? `Works, last used ${describeLastUsed(lastUsedOn)}` : 'Not set up yet'}
					</span>
				</div>
				{keys && (
					<Badge variant="outline" className="font-mono">
						{formatForDisplay(keys)}
					</Badge>
				)}
			</div>
			{canChangeKeys ? (
				<RecordKeysButton
					label={keys ? 'Change keys in COSMIC' : 'Add to COSMIC'}
					onRecord={(recorded) => addShortcut.mutate({ action, keys: recorded })}
				/>
			) : (
				<>
					<span className="text-xs text-muted-foreground">
						Add a shortcut in your desktop&apos;s keyboard settings that runs:
					</span>
					{status?.desktopCommand && <CopyableCommand command={status.desktopCommand} />}
				</>
			)}
			{addShortcut.error && (
				<span role="alert" className="text-xs text-destructive">
					{addShortcut.error.message}
				</span>
			)}
		</div>
	);
}
