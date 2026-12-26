import { QueryClient } from '@tanstack/react-query';

/**
 * TanStack Query holds every request back while the computer is offline. Most
 * of Mexboard's only read this computer, so they run anyway, and the ones that
 * need the internet show why they failed.
 */
export function createQueryClient() {
	return new QueryClient({
		defaultOptions: {
			queries: {
				networkMode: 'always',
				refetchOnReconnect: true,
				refetchOnWindowFocus: true,
				retry: false,
			},
			mutations: { networkMode: 'always' },
		},
	});
}
