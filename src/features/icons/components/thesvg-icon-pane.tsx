import { ListFilter } from 'lucide-react';
import { useMemo } from 'react';
import type { ThesvgIcon } from '@/bindings';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { IconGrid } from '@/features/icons/components/icon-grid';
import { RecentIconsRow } from '@/features/icons/components/recent-icons-row';
import { ThesvgIconCell } from '@/features/icons/components/thesvg-icon-cell';
import { useIconPreferencesStore } from '@/features/icons/stores/icon-preferences-store';
import { useIconSearchQueryStore } from '@/features/icons/stores/icon-search-query-store';
import { useRecentIconsStore } from '@/features/icons/stores/recent-icons-store';
import { getThesvgLicenseKind } from '@/features/icons/thesvg/thesvg-license';
import { useThesvgIcons } from '@/features/icons/thesvg/use-thesvg-icons';
import { searchIcons } from '@/features/icons/utils/search-icons';

const getSlug = (icon: ThesvgIcon) => icon.slug;
const getTitle = (icon: ThesvgIcon) => icon.title;
const getOtherSearchTerms = (icon: ThesvgIcon) => [icon.slug, ...icon.aliases, ...icon.categories];
const renderIcon = (icon: ThesvgIcon) => <ThesvgIconCell icon={icon} />;

/** theSVG's brand logos, downloaded on first use. */
export default function ThesvgIconPane() {
	const { data: catalog, isPending, isError, error, refetch, isFetching } = useThesvgIcons();
	const searchQuery = useIconSearchQueryStore((state) => state.searchQuery);
	const showRestrictedLogos = useIconPreferencesStore((state) => state.showRestrictedLogos);
	const setShowRestrictedLogos = useIconPreferencesStore((state) => state.setShowRestrictedLogos);
	const recentIconNames = useRecentIconsStore((state) => state.recentIconNames.thesvg);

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
		return recentIconNames
			.map((slug) => iconsBySlug.get(slug))
			.filter((icon): icon is ThesvgIcon => icon !== undefined);
	}, [shownIcons, recentIconNames]);

	if (isPending) {
		return <PaneMessage>Downloading theSVG's logo list…</PaneMessage>;
	}

	if (isError) {
		return (
			<PaneMessage>
				<span>Couldn't load theSVG's logos. {error.message}</span>
				<Button
					variant="outline"
					size="sm"
					className="cursor-pointer"
					disabled={isFetching}
					onClick={() => refetch()}
				>
					Try again
				</Button>
			</PaneMessage>
		);
	}

	const hiddenLogoCount = catalog.length - shownIcons.length;

	return (
		<>
			<div className="flex items-center justify-between gap-2 px-4 pb-1">
				<span className="text-[11px] text-muted-foreground">
					{matchingIcons.length.toLocaleString()} logos
					{hiddenLogoCount > 0 && ` · ${hiddenLogoCount.toLocaleString()} hidden by license`}
				</span>

				<DropdownMenu>
					<DropdownMenuTrigger
						render={
							<Button variant="ghost" size="sm" className="cursor-pointer text-muted-foreground">
								<ListFilter className="size-4" />
								Licenses
							</Button>
						}
					/>
					<DropdownMenuContent align="end" className="max-w-64">
						<DropdownMenuCheckboxItem
							checked={showRestrictedLogos}
							onCheckedChange={setShowRestrictedLogos}
						>
							Show logos with brand-only or unclear licenses
						</DropdownMenuCheckboxItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</div>

			<p className="px-4 pb-2 text-[11px] text-muted-foreground">
				Logos are trademarks of their owners. Right-click a logo to see its license.
			</p>

			{!searchQuery.trim() && (
				<RecentIconsRow icons={recentIcons} getKey={getSlug} renderIcon={renderIcon} />
			)}

			<IconGrid
				icons={matchingIcons}
				getKey={getSlug}
				renderIcon={renderIcon}
				emptyMessage="No theSVG logo matches your search"
			/>
		</>
	);
}

function PaneMessage({ children }: { children: React.ReactNode }) {
	return (
		<div className="flex h-32 flex-col items-center justify-center gap-2 px-4 text-center text-sm text-muted-foreground">
			{children}
		</div>
	);
}
