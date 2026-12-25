import { Button } from '@/components/ui/button';
import { type CommandId, getCommand } from '../commands';
import { keycapsOf } from '../keys/binding';
import { currentKey } from '../keys/drawing-keys';
import { useDrawingKeys } from '../settings/use-drawing-keys';
import type { KeyConflict } from './use-key-recorder';

type KeyConflictNoticeProps = { id: CommandId; conflict: KeyConflict; onSettled: () => void };

/** Two commands want one key: trade keys, take it, or leave things as they were. */
export function KeyConflictNotice({ id, conflict, onSettled }: KeyConflictNoticeProps) {
	const { keys, changeKeys } = useDrawingKeys();
	const { binding, usedBy } = conflict;
	const ownKey = currentKey(keys, id);
	const otherLabel = getCommand(usedBy).label;

	const settle = (otherKey: string | null) => {
		changeKeys({ [id]: binding, [usedBy]: otherKey });
		onSettled();
	};

	return (
		<div role="alert" className="flex flex-col gap-2 px-3 pb-3 text-sm">
			<p>
				<strong className="font-semibold">{keycapsOf(binding).join(' + ')}</strong> is already{' '}
				{otherLabel}.
			</p>
			<div className="flex flex-wrap gap-2">
				{ownKey && (
					<Button size="sm" onClick={() => settle(ownKey)}>
						Swap: {otherLabel} gets {keycapsOf(ownKey).join(' + ')}
					</Button>
				)}
				<Button size="sm" variant="outline" onClick={() => settle(null)}>
					Take it, {otherLabel} has no key
				</Button>
				<Button size="sm" variant="ghost" onClick={onSettled}>
					Cancel
				</Button>
			</div>
		</div>
	);
}
