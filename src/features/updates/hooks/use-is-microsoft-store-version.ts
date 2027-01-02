import { useQuery } from '@tanstack/react-query';
import { commands } from '@/bindings';

export function useIsMicrosoftStoreVersion(): boolean | undefined {
	const { data: isMicrosoftStoreVersion } = useQuery({
		queryKey: ['is-microsoft-store-version'],
		queryFn: commands.isMicrosoftStoreVersion,
		staleTime: Number.POSITIVE_INFINITY,
	});
	return isMicrosoftStoreVersion;
}
