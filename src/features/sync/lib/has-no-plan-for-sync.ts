import { authClient } from '@/features/auth/lib/better-auth-client';

const LONGEST_WAIT_FOR_PLAN_MS = 5_000;

export async function hasNoPlanForSync(): Promise<boolean> {
	const customer = await authClient.customer
		.state({ fetchOptions: { timeout: LONGEST_WAIT_FOR_PLAN_MS } })
		.catch(() => null);
	return customer?.data?.activeSubscriptions.length === 0;
}
