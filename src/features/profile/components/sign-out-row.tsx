import { LogOut } from 'lucide-react';
import { useState } from 'react';
import { signOut } from '@/features/auth/lib/sign-out';
import { SettingsButtonRow } from '@/features/preferences/components/settings-row';

export function SignOutRow() {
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
		<SettingsButtonRow
			icon={LogOut}
			label="Sign out"
			isDestructive
			disabled={isSigningOut}
			onClick={() => void handleSignOut()}
		/>
	);
}
