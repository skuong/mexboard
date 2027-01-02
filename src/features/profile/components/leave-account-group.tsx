import { DeleteAccountRow } from '@/features/account-deletion/components/delete-account-row';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SignOutRow } from './sign-out-row';

export function LeaveAccountGroup() {
	return (
		<SettingsGroup>
			<SignOutRow />
			<DeleteAccountRow />
		</SettingsGroup>
	);
}
