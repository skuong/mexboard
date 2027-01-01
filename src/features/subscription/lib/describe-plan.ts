import type { CustomerState } from '@polar-sh/sdk/models/components/customerstate';

export type Plan = 'focus' | 'free' | 'none';

export function describePlan(customerState: CustomerState | null | undefined): Plan {
	const subscriptions = customerState?.activeSubscriptions ?? [];
	if (subscriptions.some((subscription) => subscription.amount > 0)) return 'focus';
	return subscriptions.length > 0 ? 'free' : 'none';
}

export const PLAN_LABEL: Record<Plan, string> = { focus: 'Focus', free: 'Free', none: 'No plan' };
