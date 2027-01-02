import { SettingsSubpageHeader } from '@/features/preferences/components/settings-subpage-header';
import { useSettingsViewStore } from '@/features/preferences/stores/settings-view-store';

export function CloudPageHeader({ title }: { title: string }) {
	const openCloudPage = useSettingsViewStore((state) => state.openCloudPage);

	return (
		<SettingsSubpageHeader
			title={title}
			backLabel="Back to Cloud"
			onBack={() => openCloudPage('overview')}
		/>
	);
}
