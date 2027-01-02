import { useState } from 'react';
import { LicenseNoticeSheet } from '@/features/licenses/components/license-notice-sheet';
import { LicenseNoticesGroup } from '@/features/licenses/components/license-notices-group';
import {
	fontNotices,
	packageNotices,
	rustLibraryNotices,
} from '@/features/licenses/lib/license-notices';
import type { LicenseNotice } from '@/features/licenses/license-notice';
import { SettingsSubpageHeader } from '@/features/preferences/components/settings-subpage-header';
import { useSettingsViewStore } from '@/features/preferences/stores/settings-view-store';

export default function OpenSourceLicensesPage() {
	const openAboutPage = useSettingsViewStore((state) => state.openAboutPage);
	const [openedNotice, setOpenedNotice] = useState<LicenseNotice | null>(null);

	return (
		<>
			<SettingsSubpageHeader
				title="Open source licenses"
				backLabel="Back to About"
				onBack={() => openAboutPage('overview')}
			/>
			<p className="px-1 text-sm text-muted-foreground">
				Mexboard is built with this open source software. Thank you to everyone who made it.
			</p>
			<LicenseNoticesGroup notices={packageNotices} onOpen={setOpenedNotice} />
			<LicenseNoticesGroup
				title="Rust libraries"
				notices={rustLibraryNotices}
				onOpen={setOpenedNotice}
			/>
			<LicenseNoticesGroup
				title="Fonts for drawings"
				notices={fontNotices}
				onOpen={setOpenedNotice}
			/>
			<LicenseNoticeSheet notice={openedNotice} onClose={() => setOpenedNotice(null)} />
		</>
	);
}
