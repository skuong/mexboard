import type { ReactNode } from 'react';
import { IconSectionHeading } from '@/features/icons/components/icon-section-heading';

type IconPaneSectionsProps = {
	/** The recently used row, or null while searching or before anything was used. */
	recentRow: ReactNode | null;
	/** "All icons" or "Results". */
	gridTitle: string;
	/** Count and any note about hidden icons. */
	gridDetail: string;
	/** The provider's menu (style or licenses), shown on the first heading. */
	menu: ReactNode;
	grid: ReactNode;
};

/** The layout both providers share: an optional recent row, then the grid. */
export function IconPaneSections({
	recentRow,
	gridTitle,
	gridDetail,
	menu,
	grid,
}: IconPaneSectionsProps) {
	if (!recentRow) {
		return (
			<>
				<IconSectionHeading
					title={gridTitle}
					detail={gridDetail}
					action={menu}
					className="mb-2.5"
				/>
				{grid}
			</>
		);
	}

	return (
		<>
			<IconSectionHeading title="Recently used" action={menu} className="mb-2.5" />
			{recentRow}
			<IconSectionHeading title={gridTitle} detail={gridDetail} className="mb-2.5 mt-4" />
			{grid}
		</>
	);
}
