import { SunMoon } from 'lucide-react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
	isThemeChoice,
	THEME_CHOICES,
	type ThemeChoice,
	themeSetting,
} from '@/features/appearance/theme-setting';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsRow } from '@/features/preferences/components/settings-row';
import { useStoredSetting } from '@/features/preferences/hooks/use-stored-setting';

const THEME_LABELS: Record<ThemeChoice, string> = {
	system: 'Auto',
	light: 'Light',
	dark: 'Dark',
};

export function AppearanceSettingsGroup() {
	const { value: theme, setValue: setTheme } = useStoredSetting(themeSetting);

	return (
		<SettingsGroup title="Appearance" footer="Auto follows your desktop's light or dark setting.">
			<SettingsRow icon={SunMoon} label="Theme">
				<ToggleGroup
					variant="outline"
					size="sm"
					aria-label="Theme"
					value={theme ? [theme] : []}
					onValueChange={(values) => {
						const picked = values[values.length - 1];
						if (isThemeChoice(picked)) setTheme(picked);
					}}
				>
					{THEME_CHOICES.map((choice) => (
						<ToggleGroupItem key={choice} value={choice} className="cursor-pointer text-xs">
							{THEME_LABELS[choice]}
						</ToggleGroupItem>
					))}
				</ToggleGroup>
			</SettingsRow>
		</SettingsGroup>
	);
}
