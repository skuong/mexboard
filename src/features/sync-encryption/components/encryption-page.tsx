import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSettingsViewStore } from '@/features/preferences/stores/settings-view-store';
import { EncryptionSettingsSection } from '@/features/sync-encryption/components/encryption-settings-section';

/** Settings > Cloud > End-to-end encryption. */
export function EncryptionPage() {
	const openCloudPage = useSettingsViewStore((state) => state.openCloudPage);

	return (
		<>
			<div className="-mb-2 flex items-center gap-1">
				<Button
					variant="ghost"
					size="icon-sm"
					aria-label="Back to Cloud"
					className="cursor-pointer text-muted-foreground"
					onClick={() => openCloudPage('overview')}
				>
					<ChevronLeft className="size-5" />
				</Button>
				<h2 className="text-sm font-semibold">End-to-end encryption</h2>
			</div>
			<EncryptionSettingsSection />
		</>
	);
}
