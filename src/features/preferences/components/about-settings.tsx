import { openUrl } from '@tauri-apps/plugin-opener';
import { ExternalLink } from 'lucide-react';
import { PRIVACY_POLICY_URL, TERMS_OF_USE_URL } from '@/features/auth/legal-pages';
import { IconCredits } from '@/features/preferences/components/icon-credits';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsButtonRow } from '@/features/preferences/components/settings-row';
import { AppUpdateCard } from '@/features/updates/components/app-update-card';

export function AboutSettings() {
	return (
		<>
			<SettingsGroup title="Mexboard">
				<AppUpdateCard />
				<LegalPageRow label="Terms of use" url={TERMS_OF_USE_URL} />
				<LegalPageRow label="Privacy policy" url={PRIVACY_POLICY_URL} />
			</SettingsGroup>
			<SettingsGroup title="Icon credits">
				<div className="p-3">
					<IconCredits />
				</div>
			</SettingsGroup>
		</>
	);
}

function LegalPageRow({ label, url }: { label: string; url: string }) {
	return (
		<SettingsButtonRow
			label={label}
			value={<ExternalLink className="size-4" />}
			onClick={() => void openUrl(url)}
		/>
	);
}
