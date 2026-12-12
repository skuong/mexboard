import { useMemo } from 'react';
import { IconGrid } from '@/features/icons/components/icon-grid';
import { LucideIconCell } from '@/features/icons/components/lucide-icon-cell';
import { LucideStylePicker } from '@/features/icons/components/lucide-style-picker';
import { RecentIconsRow } from '@/features/icons/components/recent-icons-row';
import {
	getLucideCatalog,
	type LucideCatalogIcon,
} from '@/features/icons/lucide/lucide-icon-catalog';
import { useIconPreferencesStore } from '@/features/icons/stores/icon-preferences-store';
import { useIconSearchQueryStore } from '@/features/icons/stores/icon-search-query-store';
import { useRecentIconsStore } from '@/features/icons/stores/recent-icons-store';
import { searchIcons } from '@/features/icons/utils/search-icons';

const getComponentName = (icon: LucideCatalogIcon) => icon.componentName;
const getOtherSearchTerms = (icon: LucideCatalogIcon) => [icon.searchName, ...icon.aliases];

/** Lucide's icons. Loaded as its own chunk, only when the Icons tab shows Lucide. */
export default function LucideIconPane() {
	const searchQuery = useIconSearchQueryStore((state) => state.searchQuery);
	const lucideStyle = useIconPreferencesStore((state) => state.lucideStyle);
	const recentIconNames = useRecentIconsStore((state) => state.recentIconNames.lucide);
	const catalog = getLucideCatalog();

	const matchingIcons = useMemo(
		() => searchIcons(catalog, searchQuery, getComponentName, getOtherSearchTerms),
		[catalog, searchQuery],
	);

	const recentIcons = useMemo(() => {
		const iconsByName = new Map(catalog.map((icon) => [icon.componentName, icon]));
		return recentIconNames
			.map((name) => iconsByName.get(name))
			.filter((icon): icon is LucideCatalogIcon => icon !== undefined);
	}, [catalog, recentIconNames]);

	const renderIcon = (icon: LucideCatalogIcon) => (
		<LucideIconCell icon={icon} style={lucideStyle} />
	);

	return (
		<>
			<div className="flex items-center justify-between px-4 pb-1">
				<span className="text-[11px] text-muted-foreground">
					{matchingIcons.length.toLocaleString()} icons · ISC license
				</span>
				<LucideStylePicker />
			</div>

			{!searchQuery.trim() && (
				<RecentIconsRow icons={recentIcons} getKey={getComponentName} renderIcon={renderIcon} />
			)}

			<IconGrid
				icons={matchingIcons}
				getKey={getComponentName}
				renderIcon={renderIcon}
				emptyMessage="No Lucide icon matches your search"
			/>
		</>
	);
}
