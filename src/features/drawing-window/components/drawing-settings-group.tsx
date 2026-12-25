import { Save } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsRow } from '@/features/preferences/components/settings-row';
import { useStoredSetting } from '@/features/preferences/hooks/use-stored-setting';
import { saveDrawingsAutomaticallySetting } from '../settings/save-drawings-automatically-setting';

export function DrawingSettingsGroup() {
	const { value: savesAutomatically, setValue: setSavesAutomatically } = useStoredSetting(
		saveDrawingsAutomaticallySetting,
	);

	return (
		<SettingsGroup title="Drawings">
			<SettingsRow
				icon={Save}
				label="Save drawings automatically"
				description="Named drawings save a moment after each change. When off, save with Ctrl+S"
			>
				<Switch
					checked={savesAutomatically ?? saveDrawingsAutomaticallySetting.defaultValue}
					onCheckedChange={setSavesAutomatically}
					aria-label="Save drawings automatically"
					className="cursor-pointer"
				/>
			</SettingsRow>
		</SettingsGroup>
	);
}
