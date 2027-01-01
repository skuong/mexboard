import { useQuery } from '@tanstack/react-query';
import { fetchThesvgIconSvg } from '@/features/icons/thesvg/use-thesvg-icons';

export function useThesvgSvg(slug: string, variant: string) {
	return useQuery({
		queryKey: ['thesvg-svg', slug, variant],
		queryFn: () => fetchThesvgIconSvg(slug, variant),
		staleTime: Number.POSITIVE_INFINITY,
		gcTime: 30_000,
		retry: 1,
	});
}

export function toSvgDataUri(svg: string): string {
	return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
