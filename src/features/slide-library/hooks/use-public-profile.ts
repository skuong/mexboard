import { useQuery } from '@tanstack/react-query';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { fetchPublicProfile } from '../lib/slide-library-api';

/** The name this account publishes under, or null before its first publish. */
export function usePublicProfile() {
	const server = useSyncServer();
	return useQuery({
		queryKey: ['public-profile'],
		enabled: server !== null,
		// Waits for the internet: a failed check would read as "no public name yet".
		networkMode: 'online',
		queryFn: () => (server ? fetchPublicProfile(server) : null),
	});
}
