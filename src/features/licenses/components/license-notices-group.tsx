import { describeOtherNames, titleOf } from '@/features/licenses/lib/license-notices';
import type { LicenseNotice } from '@/features/licenses/license-notice';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsButtonRow } from '@/features/preferences/components/settings-row';

type LicenseNoticesGroupProps = {
	title?: string;
	notices: LicenseNotice[];
	onOpen: (notice: LicenseNotice) => void;
};

export function LicenseNoticesGroup({ title, notices, onOpen }: LicenseNoticesGroupProps) {
	return (
		<SettingsGroup title={title}>
			{notices.map((notice) => (
				<SettingsButtonRow
					key={titleOf(notice)}
					label={titleOf(notice)}
					description={describeOtherNames(notice)}
					value={notice.license}
					showChevron
					onClick={() => onOpen(notice)}
				/>
			))}
		</SettingsGroup>
	);
}
