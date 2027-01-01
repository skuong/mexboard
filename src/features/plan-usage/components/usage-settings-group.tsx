import { ClipboardList, FileClock, FileUp, HardDrive, Presentation } from 'lucide-react';
import { formatFileSize } from '@/features/file-transfers/lib/format-file-size';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { useSyncAllowance } from '../hooks/use-sync-allowance';
import { UsageRow } from './usage-row';

const formatCount = (count: number) => count.toLocaleString('en-US');

export function UsageSettingsGroup() {
	const { data: allowance } = useSyncAllowance();
	if (!allowance) return null;
	const { limits, used } = allowance;

	return (
		<SettingsGroup
			title="Usage"
			footer={`Each file can be up to ${formatFileSize(limits.largestFileBytes)} on your plan. Files shared directly on the same network don't count.`}
		>
			<UsageRow
				icon={ClipboardList}
				label="Clips synced today"
				description="Starts again at midnight UTC"
				used={used.clipsToday}
				limit={limits.clipsPerDay}
				format={formatCount}
			/>
			<UsageRow
				icon={FileUp}
				label="Files sent this month"
				description="Starts again on the 1st"
				used={used.fileBytesThisMonth}
				limit={limits.fileBytesPerMonth}
				format={formatFileSize}
			/>
			<UsageRow
				icon={FileClock}
				label="Files waiting"
				description="Frees up once your devices have them"
				used={used.waitingFileBytes}
				limit={limits.waitingFileBytes}
				format={formatFileSize}
			/>
			<UsageRow
				icon={Presentation}
				label="Published presentations"
				description="In the slide library or with a public link"
				used={used.publishedDecks}
				limit={limits.publishedDecks}
				format={formatCount}
			/>
			<UsageRow
				icon={HardDrive}
				label="Space for slides"
				description="Everything you share or publish"
				used={used.slideBytes}
				limit={limits.slideBytes}
				format={formatFileSize}
			/>
		</SettingsGroup>
	);
}
