import type { LucideCatalogIcon } from '@/features/icons/lucide/lucide-icon-catalog';
import type { LucideIconStyle } from '@/features/icons/lucide/lucide-icon-style';
import {
	lucideIconToSvg,
	lucideImportSnippet,
	lucideJsxSnippet,
} from '@/features/icons/lucide/lucide-snippets';
import type { CopyFormat } from '@/features/icons/utils/copy-format';

/** The ways a Lucide icon can be copied, in the order the sheet and menu show them. */
export function getLucideCopyFormats(
	icon: LucideCatalogIcon,
	style: LucideIconStyle,
): CopyFormat[] {
	const { componentName, Component } = icon;
	return [
		{ label: 'SVG', menuLabel: 'Copy SVG', getText: () => lucideIconToSvg(Component, style) },
		{
			label: 'JSX',
			menuLabel: 'Copy JSX',
			getText: () => lucideJsxSnippet(componentName, style),
		},
		{
			label: 'Import',
			menuLabel: 'Copy React import',
			getText: () => lucideImportSnippet(componentName),
		},
		{ label: 'Name', menuLabel: 'Copy name', getText: () => componentName },
	];
}
