import { useQuery } from '@tanstack/react-query';
import { authClient } from '@/features/auth/lib/better-auth-client';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';

/** The signed-in user's Polar customer: their name, avatar and subscriptions. */
export function useCustomerState() {
	const { data: session } = authClient.useSession();
	const userId = session?.user.id ?? null;

	return useQuery({
		queryKey: [QUERY_KEY.CUSTOMER_STATE, userId],
		enabled: userId !== null,
		queryFn: async () => {
			const { data, error } = await authClient.customer.state();
			if (error) throw new Error(error.message ?? "Couldn't load your plan");
			return data;
		},
	});
}
