import type { ThesvgIcon } from '@/bindings';
import { getThesvgIconUrl } from '@/features/icons/thesvg/thesvg-icon-url';
import { fetchThesvgIconSvg } from '@/features/icons/thesvg/use-thesvg-icons';
import type { CopyFormat } from '@/features/icons/utils/copy-format';
import { svgToJsx } from '@/features/icons/utils/svg-to-jsx';

/** The ways theSVG itself offers a logo: SVG, JSX, its CDN link and Markdown. */
export function getThesvgCopyFormats(icon: ThesvgIcon, variant: string): CopyFormat[] {
	const url = getThesvgIconUrl(icon.slug, variant);
	return [
		{ label: 'SVG', menuLabel: 'Copy SVG', getText: () => fetchThesvgIconSvg(icon.slug, variant) },
		{
			label: 'JSX',
			menuLabel: 'Copy JSX',
			getText: async () => svgToJsx(await fetchThesvgIconSvg(icon.slug, variant)),
		},
		{ label: 'CDN', menuLabel: 'Copy CDN link', getText: () => url },
		{
			label: 'Markdown',
			menuLabel: 'Copy Markdown',
			getText: () => thesvgMarkdown(icon.title, url),
		},
	];
}

/** `![GitHub](https://thesvg.org/icons/github/default.svg)`, with brackets in the title escaped. */
export function thesvgMarkdown(title: string, url: string): string {
	return `![${title.replace(/[[\]]/g, '\\$&')}](${url})`;
}
