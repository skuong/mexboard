import { useEffect, useMemo } from 'react';
import { IconGrid } from '@/features/icons/components/icon-grid';
import { IconPaneSections } from '@/features/icons/components/icon-pane-sections';
import { LucideIconCell } from '@/features/icons/components/lucide-icon-cell';
import { LucideIconSheet } from '@/features/icons/components/lucide-icon-sheet';
import { LucideStylePicker } from '@/features/icons/components/lucide-style-picker';
import { RecentIconsRow } from '@/features/icons/components/recent-icons-row';
import {
	getLucideCatalog,
	type LucideCatalogIcon,
} from '@/features/icons/lucide/lucide-icon-catalog';
import { getLucideIconTags, useLucideTags } from '@/features/icons/lucide/lucide-tags';
import { useIconPreferencesStore } from '@/features/icons/stores/icon-preferences-store';
import { useIconSearchQueryStore } from '@/features/icons/stores/icon-search-query-store';
import { useRecentIconsStore } from '@/features/icons/stores/recent-icons-store';
import { useSelectedIconStore } from '@/features/icons/stores/selected-icon-store';
import { searchIcons } from '@/features/icons/utils/search-icons';

const TILE_MIN_WIDTH = 52;
const TILE_GAP = 8;
const getComponentName = (icon: LucideCatalogIcon) => icon.componentName;

/** Lucide's icons. Loaded as its own chunk, only when the Icons tab shows Lucide. */
export default function LucideIconPane() {
	const searchQuery = useIconSearchQueryStore((state) => state.searchQuery);
	const lucideStyle = useIconPreferencesStore((state) => state.lucideStyle);
	const recentIconNames = useRecentIconsStore((state) => state.recentIconNames.lucide);
	const setShownIconNames = useSelectedIconStore((state) => state.setShownIconNames);
	const { data: tags } = useLucideTags();
	const catalog = getLucideCatalog();

	const matchingIcons = useMemo(
		() =>
			searchIcons(catalog, searchQuery, getComponentName, (icon) => [
				icon.searchName,
				...icon.aliases,
				...getLucideIconTags(tags, icon.componentName),
			]),
		[catalog, searchQuery, tags],
	);

	useEffect(() => {
		setShownIconNames('lucide', matchingIcons.map(getComponentName));
	}, [matchingIcons, setShownIconNames]);

	const recentIcons = useMemo(() => {
		const iconsByName = new Map(catalog.map((icon) => [icon.componentName, icon]));
		return recentIconNames
			.map((name) => iconsByName.get(name))
			.filter((icon): icon is LucideCatalogIcon => icon !== undefined);
	}, [catalog, recentIconNames]);

	const renderIcon = (icon: LucideCatalogIcon) => (
		<LucideIconCell icon={icon} style={lucideStyle} />
	);
	const isSearching = searchQuery.trim() !== '';
	const gridProps = {
		getKey: getComponentName,
		renderIcon,
		minCellWidth: TILE_MIN_WIDTH,
		gap: TILE_GAP,
	};

	return (
		<>
			<IconPaneSections
				menu={<LucideStylePicker />}
				recentRow={
					isSearching || recentIcons.length === 0 ? null : (
						<RecentIconsRow icons={recentIcons} {...gridProps} />
					)
				}
				gridTitle={isSearching ? 'Results' : 'All icons'}
				gridDetail={`${matchingIcons.length.toLocaleString()} · ISC license`}
				grid={
					<IconGrid
						icons={matchingIcons}
						emptyMessage="No Lucide icon matches your search"
						{...gridProps}
					/>
				}
			/>
			<LucideIconSheet />
		</>
	);
}
