import { useMutation } from '@tanstack/react-query';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { confirmEmailCode, sendEmailCode } from '../lib/email-proof-api';

/** Asking for a code by email, and confirming the address with it. */
export function useEmailProof(onConfirmed: () => void) {
	const server = useSyncServer();
	const requireServer = () => {
		if (!server) throw new Error('Sign in to confirm your email.');
		return server;
	};

	return {
		sendCode: useMutation({ mutationFn: async () => sendEmailCode(requireServer()) }),
		confirmCode: useMutation({
			mutationFn: async (code: string) => confirmEmailCode(requireServer(), code),
			onSuccess: onConfirmed,
		}),
	};
}
