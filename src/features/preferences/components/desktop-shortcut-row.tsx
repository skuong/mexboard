import { type HotkeyChord, useFormatForDisplay } from '@tanstack/react-hotkeys';
import type { GlobalShortcutAction } from '@/bindings';
import { Badge } from '@/components/ui/badge';
import { useGlobalShortcutStatus } from '@/features/hotkey/hooks/use-global-shortcut-status';
import { getHotkeyMeta } from '@/features/hotkey/hotkey-actions';
import { DesktopShortcutControls } from '@/features/preferences/components/desktop-shortcut-controls';
import { DesktopShortcutHealth } from '@/features/preferences/components/desktop-shortcut-health';

/**
 * A shortcut that the desktop runs, as on Wayland. A press coming through is what
 * shows that it works, since Mexboard can't always see the keys.
 */
export function DesktopShortcutRow({ action }: { action: GlobalShortcutAction }) {
	const { label } = getHotkeyMeta(action);
	const { data: status } = useGlobalShortcutStatus(action);
	const formatForDisplay = useFormatForDisplay();
	const keys =
		status?.keysDescription ?? (status?.keys && formatForDisplay(status.keys as HotkeyChord));

	return (
		<div className="flex flex-col gap-2 px-3 py-2.5">
			<div className="flex items-center justify-between gap-3">
				<div className="flex min-w-0 flex-col gap-0.5">
					<span className="text-sm">{label}</span>
					<DesktopShortcutHealth status={status} />
				</div>
				{keys && (
					<Badge variant="outline" className="font-mono">
						{keys}
					</Badge>
				)}
			</div>
			{status && <DesktopShortcutControls action={action} status={status} />}
		</div>
	);
}
