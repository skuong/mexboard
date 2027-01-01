import { fetch as tauriFetch } from '@tauri-apps/plugin-http';
import { z } from 'zod';
import type { SyncServer } from '@/bindings';

const syncAllowanceSchema = z.object({
	plan: z.enum(['free', 'focus']),
	limits: z.object({
		clipsPerDay: z.number().nullable(),
		fileBytesPerMonth: z.number().nullable(),
		largestFileBytes: z.number(),
		waitingFileBytes: z.number(),
		publishedDecks: z.number(),
		slideBytes: z.number().nullable(),
	}),
	used: z.object({
		clipsToday: z.number(),
		fileBytesThisMonth: z.number(),
		waitingFileBytes: z.number(),
		publishedDecks: z.number(),
		slideBytes: z.number(),
	}),
});

export type SyncAllowance = z.infer<typeof syncAllowanceSchema>;

export async function fetchSyncAllowance(server: SyncServer): Promise<SyncAllowance> {
	const response = await tauriFetch(`${server.apiBaseUrl}/api/sync-allowance`, {
		headers: { Authorization: `Bearer ${server.sessionToken}` },
	});
	if (!response.ok) throw new Error(`Could not load your plan's usage (${response.status})`);
	return syncAllowanceSchema.parse(await response.json());
}
