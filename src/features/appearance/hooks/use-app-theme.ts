import { useTheme } from 'next-themes';
import { useEffect } from 'react';
import { themeSetting } from '@/features/appearance/theme-setting';
import { useStoredSetting } from '@/features/preferences/hooks/use-stored-setting';
import { useSystemTheme } from '@/hooks/use-system-theme';

/** Applies the theme picked in Settings, or follows the desktop's while that's Auto. */
export function useAppTheme() {
	const { value: choice } = useStoredSetting(themeSetting);
	const { setTheme } = useTheme();

	useEffect(() => {
		if (choice === 'light' || choice === 'dark') setTheme(choice);
	}, [choice, setTheme]);

	useSystemTheme({ isEnabled: choice === 'system' });
}
