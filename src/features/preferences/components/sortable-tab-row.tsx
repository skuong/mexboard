import { useSortable } from '@dnd-kit/react/sortable';
import { GripVertical } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { ALWAYS_ON_TAB, getTabDefinition } from '@/features/tab/lib/tab-catalog';
import { type TabSetting, useTabSettingsStore } from '@/features/tab/stores/tab-settings-store';
import { cn } from '@/lib/utils';

/**
 * One tab in Settings > General: switch it on and off, and drag a shown tab by
 * its handle. Hidden tabs can't be dragged, since only the shown tabs' order is saved.
 */
export function SortableTabRow({ tab, index }: { tab: TabSetting; index: number }) {
	const setTabShown = useTabSettingsStore((state) => state.setTabShown);
	const { ref, handleRef, isDragging } = useSortable({
		id: tab.value,
		index,
		disabled: !tab.isShown,
	});
	const { label, description, Icon } = getTabDefinition(tab.value);
	const isAlwaysOn = tab.value === ALWAYS_ON_TAB;

	return (
		<div
			ref={ref}
			className={cn(
				'flex min-h-12 items-center gap-2 bg-card py-2.5 pr-3 pl-1',
				isDragging && 'relative z-10 shadow-md',
			)}
		>
			<button
				ref={handleRef}
				type="button"
				aria-label={`Move ${label}`}
				disabled={!tab.isShown}
				className="cursor-grab rounded-3xl p-1 text-muted-foreground active:cursor-grabbing disabled:invisible"
			>
				<GripVertical className="size-4" />
			</button>
			<Icon className="size-4 shrink-0 text-muted-foreground" />
			<div className="flex min-w-0 flex-1 flex-col gap-0.5">
				<span className="text-sm">{label}</span>
				<span className="text-xs text-muted-foreground">
					{isAlwaysOn ? 'Always shown' : description}
				</span>
			</div>
			<Switch
				checked={tab.isShown}
				disabled={isAlwaysOn}
				onCheckedChange={(isShown) => setTabShown(tab.value, isShown)}
				aria-label={`Show ${label}`}
				className="cursor-pointer"
			/>
		</div>
	);
}
