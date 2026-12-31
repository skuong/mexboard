import { useQuery } from '@tanstack/react-query';
import { listTemplates } from '../lib/templates-api';

const TEN_MINUTES = 10 * 60 * 1000;

export function useTemplates() {
	return useQuery({
		queryKey: ['templates'],
		queryFn: listTemplates,
		staleTime: TEN_MINUTES,
	});
}
