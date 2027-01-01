import { QueryClient } from '@tanstack/react-query';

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
