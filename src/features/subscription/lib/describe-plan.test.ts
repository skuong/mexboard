import type { CustomerState } from '@polar-sh/sdk/models/components/customerstate';
import { describe, expect, it } from 'vitest';
import { describePlan } from '@/features/subscription/lib/describe-plan';

function withSubscriptionAmounts(amounts: number[]): CustomerState {
	return { activeSubscriptions: amounts.map((amount) => ({ amount })) } as unknown as CustomerState;
}

describe('describePlan', () => {
	it('calls a paid subscription Focus', () => {
		expect(describePlan(withSubscriptionAmounts([0, 99]))).toBe('focus');
	});

	it('calls a subscription with no price Free', () => {
		expect(describePlan(withSubscriptionAmounts([0]))).toBe('free');
	});

	it('reports no plan without subscriptions', () => {
		expect(describePlan(withSubscriptionAmounts([]))).toBe('none');
		expect(describePlan(null)).toBe('none');
	});
});
