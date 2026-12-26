import { useHotkey } from '@tanstack/react-hotkeys';
import { useNavigate } from '@tanstack/react-router';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';

export function useOpenSettingsShortcut() {
	const { hotkeys } = useHotkeysConfig();
	const navigate = useNavigate();

	useHotkey(hotkeys.openSettings, () => void navigate({ to: '/settings' }));
}
