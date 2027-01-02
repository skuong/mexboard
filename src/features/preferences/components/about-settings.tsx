import { lazy, Suspense } from 'react';
import { PRIVACY_POLICY_URL, TERMS_OF_USE_URL } from '@/features/auth/legal-pages';
import { IconCredits } from '@/features/preferences/components/icon-credits';
import { LegalPageRow } from '@/features/preferences/components/legal-page-row';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsButtonRow } from '@/features/preferences/components/settings-row';
import { useSettingsViewStore } from '@/features/preferences/stores/settings-view-store';
import { AppUpdateCard } from '@/features/updates/components/app-update-card';

const OpenSourceLicensesPage = lazy(
	() => import('@/features/licenses/components/open-source-licenses-page'),
);

export function AboutSettings() {
	const aboutPage = useSettingsViewStore((state) => state.aboutPage);
	const openAboutPage = useSettingsViewStore((state) => state.openAboutPage);

	if (aboutPage === 'licenses') {
		return (
			<Suspense fallback={null}>
				<OpenSourceLicensesPage />
			</Suspense>
		);
	}

	return (
		<>
			<SettingsGroup title="Mexboard">
				<AppUpdateCard />
				<LegalPageRow label="Terms of use" url={TERMS_OF_USE_URL} />
				<LegalPageRow label="Privacy policy" url={PRIVACY_POLICY_URL} />
				<SettingsButtonRow
					label="Open source licenses"
					showChevron
					onClick={() => openAboutPage('licenses')}
				/>
			</SettingsGroup>
			<SettingsGroup title="Icon credits">
				<div className="p-3">
					<IconCredits />
				</div>
			</SettingsGroup>
		</>
	);
}
