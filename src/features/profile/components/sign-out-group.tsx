import { LogOut } from 'lucide-react';
import { useState } from 'react';
import { signOut } from '@/features/auth/lib/sign-out';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsButtonRow } from '@/features/preferences/components/settings-row';

export function SignOutGroup() {
	const [isSigningOut, setIsSigningOut] = useState(false);

	const handleSignOut = async () => {
		setIsSigningOut(true);
		try {
			await signOut();
		} finally {
			setIsSigningOut(false);
		}
	};

	return (
		<SettingsGroup>
			<SettingsButtonRow
				icon={LogOut}
				label="Sign out"
				isDestructive
				disabled={isSigningOut}
				onClick={() => void handleSignOut()}
			/>
		</SettingsGroup>
	);
}
