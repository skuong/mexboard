import { Button } from '@/components/ui/button';
import { authClient } from '@/features/auth/lib/better-auth-client';
import { CloudPageHeader } from '@/features/preferences/components/cloud-page-header';
import { useAccountDeletion } from '../hooks/use-account-deletion';
import { DeletionCodeForm } from './deletion-code-form';
import { DeletionConsequences } from './deletion-consequences';

export function DeleteAccountPage() {
	const { data: session } = authClient.useSession();
	const deletion = useAccountDeletion();
	const { emailCode, deleteAccount } = deletion;
	const error = deleteAccount.error ?? emailCode.error;
	const email = session?.user.email;

	return (
		<>
			<CloudPageHeader title="Delete account" />
			<DeletionConsequences />
			{emailCode.isSuccess ? (
				<DeletionCodeForm deletion={deletion} email={email} />
			) : (
				<div className="flex flex-col items-start gap-3 px-1">
					<p className="text-sm text-muted-foreground">
						We email a 6-digit code to {email} first, so nobody else can delete your account.
					</p>
					<Button
						className="cursor-pointer"
						onClick={() => emailCode.mutate()}
						disabled={emailCode.isPending}
					>
						{emailCode.isPending ? 'Sending…' : 'Email me a code'}
					</Button>
				</div>
			)}
			{error && (
				<p className="px-1 text-sm text-destructive" role="alert">
					{error.message}
				</p>
			)}
		</>
	);
}
