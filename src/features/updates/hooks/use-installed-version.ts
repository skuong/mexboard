import { useQuery } from '@tanstack/react-query';
import { getVersion } from '@tauri-apps/api/app';

export function useInstalledVersion(): string | undefined {
	const { data: installedVersion } = useQuery({
		queryKey: ['installed-version'],
		queryFn: getVersion,
		staleTime: Number.POSITIVE_INFINITY,
	});
	return installedVersion;
}
