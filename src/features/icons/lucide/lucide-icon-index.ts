import {
	getLucideCatalog,
	type LucideCatalogIcon,
} from '@/features/icons/lucide/lucide-icon-catalog';
import {
	getLucideIconId,
	getLucideIconTags,
	loadLucideTagIndex,
	toLookupKey,
} from '@/features/icons/lucide/lucide-tags';

export type IndexedLucideIcon = Pick<LucideCatalogIcon, 'Component' | 'aliases'> & {
	id: string;
	tags: readonly string[];
};

export type LucideIconIndex = {
	icons: readonly IndexedLucideIcon[];
	findByName: (name: string) => IndexedLucideIcon | undefined;
};

let index: Promise<LucideIconIndex> | undefined;

export function loadLucideIconIndex(): Promise<LucideIconIndex> {
	index ??= buildLucideIconIndex();
	return index;
}

async function buildLucideIconIndex(): Promise<LucideIconIndex> {
	const tagIndex = await loadLucideTagIndex();
	const icons = getLucideCatalog().map(({ componentName, aliases, Component }) => ({
		id: getLucideIconId(tagIndex, componentName),
		tags: getLucideIconTags(tagIndex, componentName),
		aliases,
		Component,
	}));
	const byOldName = new Map(
		icons.flatMap((icon) => icon.aliases.map((alias) => [toLookupKey(alias), icon] as const)),
	);
	const byId = new Map(icons.map((icon) => [toLookupKey(icon.id), icon]));
	return {
		icons,
		findByName: (name) => byId.get(toLookupKey(name)) ?? byOldName.get(toLookupKey(name)),
	};
}
