import type { LucideIcon } from 'lucide-react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
	DEFAULT_LUCIDE_ICON_STYLE,
	type LucideIconStyle,
} from '@/features/icons/lucide/lucide-icon-style';

/** The SVG markup lucide-react renders for the icon, one element per line. */
export function lucideIconToSvg(Component: LucideIcon, style: LucideIconStyle): string {
	const markup = renderToStaticMarkup(
		createElement(Component, { size: style.size, strokeWidth: style.strokeWidth }),
	);
	// Lucide icons are flat: one <svg> holding paths, circles and so on.
	return markup.replace(/></g, '>\n  <').replace(/\n {2}<\/svg>$/, '\n</svg>');
}

/** `<House />`, with the size and stroke props only when they differ from Lucide's defaults. */
export function lucideJsxSnippet(componentName: string, style: LucideIconStyle): string {
	const props = [
		style.size === DEFAULT_LUCIDE_ICON_STYLE.size ? undefined : `size={${style.size}}`,
		style.strokeWidth === DEFAULT_LUCIDE_ICON_STYLE.strokeWidth
			? undefined
			: `strokeWidth={${style.strokeWidth}}`,
	].filter(Boolean);

	return props.length > 0 ? `<${componentName} ${props.join(' ')} />` : `<${componentName} />`;
}

export function lucideImportSnippet(componentName: string): string {
	return `import { ${componentName} } from 'lucide-react';`;
}
