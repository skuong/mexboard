import type { GlobalShortcutAction } from '@/bindings';
import { useGlobalShortcutStatus } from '@/features/hotkey/hooks/use-global-shortcut-status';
import { DesktopShortcutRow } from '@/features/preferences/components/desktop-shortcut-row';
import { HotkeyRow } from '@/features/preferences/components/hotkey-row';

/** A shortcut that works in every app: Mexboard's own keys, or the desktop's. */
export function GlobalShortcutRow({ action }: { action: GlobalShortcutAction }) {
	const { data: status } = useGlobalShortcutStatus(action);
	if (status?.owner === 'desktop') return <DesktopShortcutRow action={action} />;
	return <HotkeyRow action={action} />;
}
