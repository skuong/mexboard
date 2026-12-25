import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Kbd, KbdGroup } from '@/components/ui/kbd';
import { cn } from '@/lib/utils';
import { type CommandId, getCommand } from '../commands';
import { type KeyBinding, keycapsOf } from '../keys/binding';
import { currentKey, isKeyChanged } from '../keys/drawing-keys';
import { useDrawingKeys } from '../settings/use-drawing-keys';
import { KeyConflictNotice } from './key-conflict-notice';
import { useKeyRecorder } from './use-key-recorder';

/** One command and its key. Press the key button, then the new key. */
export function CommandKeyRow({ id }: { id: CommandId }) {
	const { keys } = useDrawingKeys();
	const { isRecording, problem, conflict, toggle, putBack, settleConflict } = useKeyRecorder(id);
	const { label } = getCommand(id);
	const isChanged = isKeyChanged(keys, id);

	return (
		<li aria-label={label}>
			<div className="flex min-h-12 items-center justify-between gap-3 px-3 py-1.5">
				<div className="flex min-w-0 flex-col">
					<span className={cn('text-sm', isChanged && 'font-semibold')}>{label}</span>
					{isRecording && !problem && (
						<span className="text-xs text-muted-foreground">
							Backspace leaves it without a key. Esc cancels.
						</span>
					)}
					{problem && (
						<span role="alert" className="text-xs text-destructive">
							{problem}
						</span>
					)}
				</div>
				<div className="flex shrink-0 items-center gap-1">
					{isChanged && !isRecording && (
						<Button
							variant="ghost"
							size="icon-sm"
							aria-label={`Put back the key for ${label}`}
							title="Put back the preset's key"
							onClick={putBack}
						>
							<RotateCcw />
						</Button>
					)}
					<Button
						variant={isRecording ? 'default' : 'ghost'}
						size="sm"
						aria-label={`Change the key for ${label}`}
						data-recording-hotkey={isRecording || undefined}
						onClick={toggle}
						className="h-9 min-w-16 justify-end"
					>
						{isRecording ? 'Press a key…' : <KeyLabel binding={currentKey(keys, id)} />}
					</Button>
				</div>
			</div>
			{conflict && <KeyConflictNotice id={id} conflict={conflict} onSettled={settleConflict} />}
		</li>
	);
}

function KeyLabel({ binding }: { binding: KeyBinding | null }) {
	if (!binding) return <span className="text-xs text-muted-foreground">Add a key</span>;
	return (
		<KbdGroup>
			{keycapsOf(binding).map((cap) => (
				<Kbd key={cap} className="h-6 min-w-6 border text-foreground">
					{cap}
				</Kbd>
			))}
		</KbdGroup>
	);
}
