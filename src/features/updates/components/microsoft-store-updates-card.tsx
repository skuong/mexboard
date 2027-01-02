import { openUrl } from '@tauri-apps/plugin-opener';
import { ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UpdatesHeading } from '@/features/updates/components/updates-heading';

const MICROSOFT_STORE_UPDATES_PAGE = 'ms-windows-store://downloadsandupdates';

export function MicrosoftStoreUpdatesCard() {
	return (
		<div className="flex flex-col gap-3 p-3">
			<UpdatesHeading />
			<p className="text-xs text-muted-foreground">
				The Microsoft Store keeps Mexboard up to date.
			</p>
			<div>
				<Button
					size="sm"
					variant="outline"
					onClick={() => void openUrl(MICROSOFT_STORE_UPDATES_PAGE)}
					className="cursor-pointer"
				>
					<ExternalLink />
					Open Microsoft Store
				</Button>
			</div>
		</div>
	);
}
