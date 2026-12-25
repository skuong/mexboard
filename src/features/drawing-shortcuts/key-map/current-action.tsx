import { Kbd, KbdGroup } from '@/components/ui/kbd';
import { getCommand } from '../commands';
import type { CommandPlace } from '../commands/command';
import { useBorrowedToolStore } from '../drawing/borrowed-tool';
import { useActiveTool } from '../drawing/use-active-tool';
import { type KeyLayer, keycapsOf } from '../keys/binding';
import { currentKey } from '../keys/drawing-keys';
import { useShortcutViewStore } from '../settings/shortcut-view-store';
import { useDrawingKeys } from '../settings/use-drawing-keys';

const LAYER_TIPS: Record<KeyLayer, string> = {
	press: 'Press a key for its tool. Hold Shift or Space for more.',
	shift: 'Shift gives a close relative of the key, such as redo for undo.',
	space: 'Space moves you around. Drag to pan, or press a key to zoom or change slides.',
};
const BORROW_TIP = 'Hold a tool key while you draw to borrow that tool. Let go to get yours back.';
const PRESENTING_TIP = 'Arrows, Space, a clicker, slide numbers and Esc always work too.';

/** Says which tool is on and what the last key did, next to the key map. */
export function CurrentAction({ place, layer }: { place: CommandPlace; layer: KeyLayer }) {
	const { keys } = useDrawingKeys();
	const lastCommand = useShortcutViewStore((state) => state.lastCommand);
	const borrowed = useBorrowedToolStore((state) => state.borrowed);
	const activeTool = useActiveTool();
	const lastKey = lastCommand && currentKey(keys, lastCommand);
	const canBorrow = keys.preset === 'leftHand' && keys.borrowsHeldTools;
	const drawingTip = layer === 'press' && canBorrow ? BORROW_TIP : LAYER_TIPS[layer];

	return (
		<div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 text-sm" aria-live="polite">
			{activeTool && (
				<p className="font-semibold">
					{getCommand(activeTool).label}
					{borrowed?.used && borrowed.command === activeTool && (
						<span className="font-normal text-muted-foreground"> until you let go</span>
					)}
				</p>
			)}
			{lastCommand && lastCommand !== activeTool && lastKey && (
				<p className="flex items-center gap-2 text-muted-foreground">
					<KbdGroup>
						{keycapsOf(lastKey).map((cap) => (
							<Kbd key={cap}>{cap}</Kbd>
						))}
					</KbdGroup>
					{getCommand(lastCommand).label}
				</p>
			)}
			<p className="max-w-72 text-xs text-muted-foreground">
				{place === 'drawing' ? drawingTip : PRESENTING_TIP}
			</p>
		</div>
	);
}
