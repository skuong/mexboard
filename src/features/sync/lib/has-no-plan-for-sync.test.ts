import { describe, expect, it, vi } from 'vitest';
import { hasNoPlanForSync } from './has-no-plan-for-sync';

const readCustomer = vi.hoisted(() => vi.fn());
vi.mock('@/features/auth/lib/better-auth-client', () => ({
	authClient: { customer: { state: readCustomer } },
}));

describe('hasNoPlanForSync', () => {
	it('is true only for an account known to have no plan', async () => {
		readCustomer.mockResolvedValueOnce({ data: { activeSubscriptions: [] } });
		expect(await hasNoPlanForSync()).toBe(true);
		readCustomer.mockResolvedValueOnce({ data: { activeSubscriptions: [{ amount: 0 }] } });
		expect(await hasNoPlanForSync()).toBe(false);
	});

	it('lets sync start when Mexboard opens without a network', async () => {
		readCustomer.mockRejectedValueOnce(new Error('offline'));
		expect(await hasNoPlanForSync()).toBe(false);
		readCustomer.mockResolvedValueOnce({ data: null, error: { status: 503 } });
		expect(await hasNoPlanForSync()).toBe(false);
	});
});
