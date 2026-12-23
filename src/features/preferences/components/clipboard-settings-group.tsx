import { ClipboardCopy, Rows3 } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { useClipboardMonitoringStore } from '@/features/clipboard/stores/clipboard-monitoring-store';
import { ClearHistoryRow } from '@/features/preferences/components/clear-history-row';
import { ClipboardPerPageLimitSetting } from '@/features/preferences/components/clipboard-per-page-limit-setting';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsRow } from '@/features/preferences/components/settings-row';
import { SkipPasswordsRow } from '@/features/preferences/components/skip-passwords-row';

export function ClipboardSettingsGroup() {
	const isMonitoring = useClipboardMonitoringStore((state) => state.isMonitoring);
	const toggleMonitoring = useClipboardMonitoringStore((state) => state.toggleMonitoring);

	return (
		<SettingsGroup title="History and privacy">
			<SettingsRow
				icon={ClipboardCopy}
				label="Save what I copy"
				description={isMonitoring ? 'New copies are added to your history' : 'Paused'}
			>
				<Switch
					checked={isMonitoring}
					onCheckedChange={toggleMonitoring}
					aria-label="Save what I copy"
					className="cursor-pointer"
				/>
			</SettingsRow>
			<SkipPasswordsRow />
			<SettingsRow icon={Rows3} label="Clips per page">
				<ClipboardPerPageLimitSetting />
			</SettingsRow>
			<ClearHistoryRow />
		</SettingsGroup>
	);
}
