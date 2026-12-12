import { useEffect, useMemo } from 'react';
import type { ThesvgIcon } from '@/bindings';
import { IconGrid } from '@/features/icons/components/icon-grid';
import { IconPaneError, IconPaneMessage } from '@/features/icons/components/icon-pane-message';
import { IconPaneSections } from '@/features/icons/components/icon-pane-sections';
import { RecentIconsRow } from '@/features/icons/components/recent-icons-row';
import { THESVG_CARD_HEIGHT, ThesvgIconCell } from '@/features/icons/components/thesvg-icon-cell';
import { ThesvgLicenseFilter } from '@/features/icons/components/thesvg-license-filter';
import { ThesvgLogoSheet } from '@/features/icons/components/thesvg-logo-sheet';
import { useIconPreferencesStore } from '@/features/icons/stores/icon-preferences-store';
import { useIconSearchQueryStore } from '@/features/icons/stores/icon-search-query-store';
import { useRecentIconsStore } from '@/features/icons/stores/recent-icons-store';
import { useSelectedIconStore } from '@/features/icons/stores/selected-icon-store';
import { getThesvgLicenseKind } from '@/features/icons/thesvg/thesvg-license';
import { useThesvgIcons } from '@/features/icons/thesvg/use-thesvg-icons';
import { searchIcons } from '@/features/icons/utils/search-icons';

const getSlug = (icon: ThesvgIcon) => icon.slug;
const getTitle = (icon: ThesvgIcon) => icon.title;
const getOtherSearchTerms = (icon: ThesvgIcon) => [icon.slug, ...icon.aliases, ...icon.categories];
const gridProps = {
	getKey: getSlug,
	renderIcon: (icon: ThesvgIcon) => <ThesvgIconCell icon={icon} />,
	minCellWidth: 80,
	gap: 10,
};

/** theSVG's brand logos, downloaded on first use. */
export default function ThesvgIconPane() {
	const { data: catalog, isPending, isError, error, refetch, isFetching } = useThesvgIcons();
	const searchQuery = useIconSearchQueryStore((state) => state.searchQuery);
	const showRestrictedLogos = useIconPreferencesStore((state) => state.showRestrictedLogos);
	const recentIconNames = useRecentIconsStore((state) => state.recentIconNames.thesvg);
	const setShownIconNames = useSelectedIconStore((state) => state.setShownIconNames);

	const shownIcons = useMemo(
		() =>
			(catalog ?? []).filter(
				(icon) => showRestrictedLogos || getThesvgLicenseKind(icon.license) !== 'restricted',
			),
		[catalog, showRestrictedLogos],
	);
	const matchingIcons = useMemo(
		() => searchIcons(shownIcons, searchQuery, getTitle, getOtherSearchTerms),
		[shownIcons, searchQuery],
	);
	const recentIcons = useMemo(() => {
		const iconsBySlug = new Map(shownIcons.map((icon) => [icon.slug, icon]));
		return recentIconNames.flatMap((slug) => iconsBySlug.get(slug) ?? []);
	}, [shownIcons, recentIconNames]);

	useEffect(() => {
		setShownIconNames('thesvg', matchingIcons.map(getSlug));
	}, [matchingIcons, setShownIconNames]);

	if (isPending) return <IconPaneMessage>Downloading theSVG's logo list…</IconPaneMessage>;
	if (isError) {
		return (
			<IconPaneError
				message={`Couldn't load theSVG's logos. ${error.message}`}
				isRetrying={isFetching}
				onRetry={() => refetch()}
			/>
		);
	}

	const hiddenLogoCount = catalog.length - shownIcons.length;
	const isSearching = searchQuery.trim() !== '';

	return (
		<>
			<IconPaneSections
				menu={<ThesvgLicenseFilter />}
				recentRow={
					isSearching || recentIcons.length === 0 ? null : (
						<RecentIconsRow icons={recentIcons} rowHeight={THESVG_CARD_HEIGHT} {...gridProps} />
					)
				}
				gridTitle={isSearching ? 'Results' : 'All logos'}
				gridDetail={`${matchingIcons.length.toLocaleString()}${hiddenLogoCount > 0 ? ` · ${hiddenLogoCount.toLocaleString()} hidden by license` : ''}`}
				grid={
					<IconGrid
						icons={matchingIcons}
						emptyMessage="No theSVG logo matches your search"
						getRowHeight={() => THESVG_CARD_HEIGHT}
						{...gridProps}
					/>
				}
			/>
			<ThesvgLogoSheet />
		</>
	);
}
