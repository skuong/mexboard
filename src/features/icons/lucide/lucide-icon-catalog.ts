import * as lucideExports from 'lucide-react';
import { type LucideIcon, icons as lucideIconsByName } from 'lucide-react';

export type LucideCatalogIcon = {
	componentName: string;
	aliases: string[];
	searchName: string;
	Component: LucideIcon;
};

let catalog: LucideCatalogIcon[] | undefined;

export function getLucideCatalog(): LucideCatalogIcon[] {
	catalog ??= buildLucideCatalog(lucideIconsByName, lucideExports);
	return catalog;
}

export function buildLucideCatalog(
	iconsByName: Record<string, LucideIcon>,
	allExports: Record<string, unknown>,
): LucideCatalogIcon[] {
	const aliasesByComponent = new Map<unknown, string[]>();
	for (const [exportName, exportedValue] of Object.entries(allExports)) {
		if (isPrefixedOrSuffixedSpelling(exportName)) continue;
		const aliases = aliasesByComponent.get(exportedValue) ?? [];
		aliases.push(exportName);
		aliasesByComponent.set(exportedValue, aliases);
	}

	return Object.entries(iconsByName)
		.map(([componentName, Component]) => ({
			componentName,
			aliases: (aliasesByComponent.get(Component) ?? []).filter((name) => name !== componentName),
			searchName: splitIntoWords(componentName),
			Component,
		}))
		.sort((first, second) => first.componentName.localeCompare(second.componentName));
}

function isPrefixedOrSuffixedSpelling(exportName: string): boolean {
	return /^Lucide[A-Z0-9]/.test(exportName) || /[a-z0-9]Icon$/.test(exportName);
}

export function splitIntoWords(componentName: string): string {
	return componentName
		.replace(/([a-z])([A-Z0-9])/g, '$1 $2')
		.replace(/([A-Z])([A-Z][a-z])/g, '$1 $2')
		.replace(/([0-9])([A-Za-z])/g, '$1 $2')
		.toLocaleLowerCase();
}
