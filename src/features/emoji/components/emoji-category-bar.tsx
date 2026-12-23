import { useRef } from 'react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useCategoryAtTop } from '@/features/emoji/hooks/use-category-at-top';
import { emojiCategoryIcon } from '@/features/emoji/lib/emoji-category-icons';
import { pickerViewportOf, scrollToCategory } from '@/features/emoji/lib/emoji-picker-viewport';
import { useEmojiCategoriesStore } from '@/features/emoji/stores/emoji-categories-store';
import { useEmojiSearchQueryStore } from '@/features/emoji/stores/emoji-search-query-store';

/** Jumps to a group of emoji. Hidden while searching, since a search lists only matches. */
export function EmojiCategoryBar() {
	const barRef = useRef<HTMLDivElement>(null);
	const listedCategories = useEmojiCategoriesStore((state) => state.listedCategories);
	const isSearching = useEmojiSearchQueryStore((state) => state.searchQuery.trim() !== '');
	const positionAtTop = useCategoryAtTop(barRef);

	const jumpTo = (position: number) => {
		const viewport = pickerViewportOf(barRef.current);
		if (viewport) scrollToCategory(viewport, position);
	};

	return (
		<div ref={barRef} hidden={isSearching} className="border-t py-1">
			<ToggleGroup value={[String(positionAtTop)]} className="w-full justify-between">
				{listedCategories.map((category, position) => {
					const Icon = emojiCategoryIcon(category.index);
					return (
						<Tooltip key={category.index}>
							<TooltipTrigger
								render={
									<ToggleGroupItem
										value={String(position)}
										aria-label={category.label}
										size="sm"
										className="min-w-0 flex-1"
										onClick={() => jumpTo(position)}
									>
										<Icon />
									</ToggleGroupItem>
								}
							/>
							<TooltipContent side="top">{category.label}</TooltipContent>
						</Tooltip>
					);
				})}
			</ToggleGroup>
		</div>
	);
}
