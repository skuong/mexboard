import { Rows3 } from 'lucide-react';
import { ClearHistoryRow } from '@/features/preferences/components/clear-history-row';
import { ClipboardPerPageLimitSetting } from '@/features/preferences/components/clipboard-per-page-limit-setting';
import { PauseSavingRow } from '@/features/preferences/components/pause-saving-row';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsRow } from '@/features/preferences/components/settings-row';
import { SkipPasswordsRow } from '@/features/preferences/components/skip-passwords-row';

export function ClipboardSettingsGroup() {
	return (
		<SettingsGroup title="History and privacy">
			<PauseSavingRow />
			<SkipPasswordsRow />
			<SettingsRow icon={Rows3} label="Clips per page">
				<ClipboardPerPageLimitSetting />
			</SettingsRow>
			<ClearHistoryRow />
		</SettingsGroup>
	);
}
