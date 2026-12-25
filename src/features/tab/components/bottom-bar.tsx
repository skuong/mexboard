import { PickedClipsBar } from '@/features/clip-picking/components/picked-clips-bar';
import { useIsPickingClips } from '@/features/clip-picking/stores/picked-clips-store';
import { TabStrip } from '@/features/tab/components/tab-strip';
import { ALWAYS_ON_TAB, type TabValue } from '@/features/tab/lib/tab-catalog';
import { cn } from '@/utils/cn';

type BottomBarProps = { tabs: TabValue[]; activeTab: TabValue };

/**
 * The tab bar, or the picked clips' bar while clips are being picked. The tab
 * bar keeps its place underneath, so the list above doesn't move.
 */
export function BottomBar({ tabs, activeTab }: BottomBarProps) {
	const isPicking = useIsPickingClips();
	const showsPickedClips = isPicking && activeTab === ALWAYS_ON_TAB;

	return (
		<div className="relative">
			<div className={cn(showsPickedClips && 'invisible')}>
				<TabStrip tabs={tabs} />
			</div>
			{showsPickedClips && <PickedClipsBar />}
		</div>
	);
}
