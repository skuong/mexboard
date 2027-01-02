import { useMutation } from '@tanstack/react-query';
import { endSignInHere } from '@/features/auth/lib/sign-out';
import { useLeftAccountStore } from '@/features/auth/stores/left-account-store';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { deleteAccountOnServer, emailDeletionCode } from '../lib/account-deletion-api';

export function useAccountDeletion() {
	const server = useSyncServer();
	const requireServer = () => {
		if (!server) throw new Error('Sign in to delete your account.');
		return server;
	};

	return {
		emailCode: useMutation({ mutationFn: async () => emailDeletionCode(requireServer()) }),
		deleteAccount: useMutation({
			mutationFn: async (code: string) => {
				await deleteAccountOnServer(requireServer(), code);
				useLeftAccountStore.getState().showReason('account-deleted-here');
				await endSignInHere();
			},
		}),
	};
}

export type AccountDeletion = ReturnType<typeof useAccountDeletion>;
