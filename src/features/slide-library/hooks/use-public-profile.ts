import { useQuery } from '@tanstack/react-query';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { fetchPublicProfile } from '../lib/slide-library-api';

export function usePublicProfile() {
	const server = useSyncServer();
	return useQuery({
		queryKey: ['public-profile'],
		enabled: server !== null,
		networkMode: 'online',
		queryFn: () => (server ? fetchPublicProfile(server) : null),
	});
}
