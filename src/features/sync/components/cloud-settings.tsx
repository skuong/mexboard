import { authClient } from '@/features/auth/lib/better-auth-client';
import { DevicesSettingsGroup } from '@/features/devices/components/devices-settings-group';
import { FilesSettingsGroup } from '@/features/file-transfers/components/files-settings-group';
import { UsageSettingsGroup } from '@/features/plan-usage/components/usage-settings-group';
import { useSettingsViewStore } from '@/features/preferences/stores/settings-view-store';
import { AccountCard } from '@/features/profile/components/account-card';
import { SignOutGroup } from '@/features/profile/components/sign-out-group';
import { PlanSettingsGroup } from '@/features/subscription/components/plan-settings-group';
import { CloudSignIn } from '@/features/sync/components/cloud-sign-in';
import { SyncSettingsGroup } from '@/features/sync/components/sync-settings-group';
import { EncryptionPage } from '@/features/sync-encryption/components/encryption-page';
import { PrivacySettingsGroup } from '@/features/sync-encryption/components/privacy-settings-group';

export function CloudSettings() {
	const { data: session, isPending } = authClient.useSession();
	const cloudPage = useSettingsViewStore((state) => state.cloudPage);

	if (isPending) {
		return <p className="py-8 text-center text-sm text-muted-foreground">Loading…</p>;
	}
	if (!session) return <CloudSignIn />;
	if (cloudPage === 'encryption') return <EncryptionPage />;

	return (
		<>
			<AccountCard />
			<SyncSettingsGroup />
			<PrivacySettingsGroup />
			<DevicesSettingsGroup />
			<FilesSettingsGroup />
			<UsageSettingsGroup />
			<PlanSettingsGroup />
			<SignOutGroup />
		</>
	);
}
