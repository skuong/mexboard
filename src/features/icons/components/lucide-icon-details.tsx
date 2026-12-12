import { LucideIconPreview } from '@/features/icons/components/lucide-icon-preview';
import type { LucideCatalogIcon } from '@/features/icons/lucide/lucide-icon-catalog';
import {
	getLucideIconId,
	getLucideIconTags,
	useLucideTags,
} from '@/features/icons/lucide/lucide-tags';

type LucideIconDetailsProps = {
	icon: LucideCatalogIcon;
	strokeWidth: number;
};

/** The top of a Lucide icon's sheet: the large preview, its names and its tags. */
export function LucideIconDetails({ icon, strokeWidth }: LucideIconDetailsProps) {
	const { data: tags } = useLucideTags();
	const iconTags = getLucideIconTags(tags, icon.componentName);

	return (
		<div className="flex items-start gap-4">
			<LucideIconPreview Component={icon.Component} strokeWidth={strokeWidth} />
			<div className="min-w-0 flex-1 pt-0.5 pr-9">
				<h3 className="truncate text-lg font-semibold tracking-tight">
					{getLucideIconId(tags, icon.componentName)}
				</h3>
				<p className="mt-1 truncate font-mono text-xs text-muted-foreground">
					{`<${icon.componentName} />`}
				</p>
				{iconTags.length > 0 && (
					<p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground/80">
						{iconTags.join(', ')}
					</p>
				)}
			</div>
		</div>
	);
}
