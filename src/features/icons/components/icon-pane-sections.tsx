import type { ReactNode } from 'react';
import { IconSectionHeading } from '@/features/icons/components/icon-section-heading';

type IconPaneSectionsProps = {
	/** The recently used row, or null while searching or before anything was used. */
	recentRow: ReactNode | null;
	gridTitle: string;
	gridDetail: string;
	menu: ReactNode;
	grid: ReactNode;
};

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
				<IconSectionHeading title={gridTitle} detail={gridDetail} action={menu} className="mb-2" />
				{grid}
			</>
		);
	}

	return (
		<>
			<IconSectionHeading title="Recently used" action={menu} className="mb-2" />
			{recentRow}
			<IconSectionHeading title={gridTitle} detail={gridDetail} className="mt-4 mb-2" />
			{grid}
		</>
	);
}
