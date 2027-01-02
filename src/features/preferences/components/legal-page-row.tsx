import { openUrl } from '@tauri-apps/plugin-opener';
import { ExternalLink } from 'lucide-react';
import { SettingsButtonRow } from '@/features/preferences/components/settings-row';

export function LegalPageRow({ label, url }: { label: string; url: string }) {
	return (
		<SettingsButtonRow
			label={label}
			value={<ExternalLink className="size-4" />}
			onClick={() => void openUrl(url)}
		/>
	);
}
