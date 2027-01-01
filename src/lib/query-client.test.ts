import { MutationObserver, onlineManager } from '@tanstack/react-query';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { createQueryClient } from './query-client';

beforeEach(() => onlineManager.setOnline(false));
afterEach(() => onlineManager.setOnline(true));

it('reads from this computer while offline', async () => {
	const clips = await createQueryClient().fetchQuery({
		queryKey: ['clips'],
		queryFn: async () => ['a copied line'],
	});
	expect(clips).toEqual(['a copied line']);
});

it('makes changes on this computer while offline', async () => {
	const rename = new MutationObserver(createQueryClient(), {
		mutationFn: async (name: string) => `${name}.excalidraw`,
	});
	await expect(rename.mutate('Plan')).resolves.toBe('Plan.excalidraw');
});
