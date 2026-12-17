import { IconCredits } from '@/features/preferences/components/icon-credits';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { AppUpdateCard } from '@/features/updates/components/app-update-card';

export function AboutSettings() {
	return (
		<>
			<SettingsGroup title="Mexboard">
				<AppUpdateCard />
			</SettingsGroup>
			<SettingsGroup title="Icon credits">
				<div className="p-3">
					<IconCredits />
				</div>
			</SettingsGroup>
		</>
	);
}
