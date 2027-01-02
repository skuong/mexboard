import { AppUpdateCard } from '@/features/updates/components/app-update-card';
import { MicrosoftStoreUpdatesCard } from '@/features/updates/components/microsoft-store-updates-card';
import { useIsMicrosoftStoreVersion } from '@/features/updates/hooks/use-is-microsoft-store-version';

export function UpdatesCard() {
	const isMicrosoftStoreVersion = useIsMicrosoftStoreVersion();

	if (isMicrosoftStoreVersion === undefined) return null;
	return isMicrosoftStoreVersion ? <MicrosoftStoreUpdatesCard /> : <AppUpdateCard />;
}
