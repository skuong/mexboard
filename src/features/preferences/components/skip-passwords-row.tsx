import { KeyRound } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { skipMarkedPasswordsSetting } from '@/features/clipboard/settings/skip-marked-passwords-setting';
import { SettingsRow } from '@/features/preferences/components/settings-row';
import { useStoredSetting } from '@/features/preferences/hooks/use-stored-setting';

/** Copies that a password manager marks as passwords are neither saved nor sent to devices. */
export function SkipPasswordsRow() {
	const { value: isSkipping, setValue: setSkipping } = useStoredSetting(skipMarkedPasswordsSetting);

	return (
		<SettingsRow
			icon={KeyRound}
			label="Skip passwords"
			description="KeePassXC, Bitwarden's desktop app and Firefox's saved logins mark their copies"
		>
			<Switch
				checked={isSkipping ?? skipMarkedPasswordsSetting.defaultValue}
				onCheckedChange={setSkipping}
				aria-label="Skip passwords"
				className="cursor-pointer"
			/>
		</SettingsRow>
	);
}
