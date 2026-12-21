import { useHotkey } from '@tanstack/react-hotkeys';
import { useNavigate } from '@tanstack/react-router';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';

/** The Settings shortcut opens Settings from any tab. Escape or Back closes it. */
export function useOpenSettingsShortcut() {
	const { hotkeys } = useHotkeysConfig();
	const navigate = useNavigate();

	useHotkey(hotkeys.openSettings, () => void navigate({ to: '/settings' }));
}
