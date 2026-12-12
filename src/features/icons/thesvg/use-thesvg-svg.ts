import { useQuery } from '@tanstack/react-query';
import { fetchThesvgIconSvg } from '@/features/icons/thesvg/use-thesvg-icons';

/**
 * One logo variant's SVG markup. Rust keeps a copy on disk, so a logo is
 * downloaded once and works offline after that.
 */
export function useThesvgSvg(slug: string, variant: string) {
	return useQuery({
		queryKey: ['thesvg-svg', slug, variant],
		queryFn: () => fetchThesvgIconSvg(slug, variant),
		staleTime: Number.POSITIVE_INFINITY,
		gcTime: 30_000,
		retry: 1,
	});
}

/**
 * The markup as an image address. Shown through <img> or a CSS mask, any
 * script inside the SVG never runs.
 */
export function toSvgDataUri(svg: string): string {
	return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
