import { useHotkeyRecorder } from '@tanstack/react-hotkeys';
import { Keyboard, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { keycapsOf } from '../keys/binding';
import type { KeySearch } from './use-key-search';

/** Find a command by its name, or press a key to see what it does. */
export function SearchBar({ search }: { search: KeySearch }) {
	const { words, code, searchWords, searchKey } = search;
	const recorder = useHotkeyRecorder({
		recordBy: 'code',
		onRecord: (_chord, { event }) => searchKey(event.code),
	});
	const { isRecording } = recorder;

	return (
		<div className="flex gap-2">
			<InputGroup className="h-10 flex-1">
				<InputGroupAddon>
					<Search />
				</InputGroupAddon>
				<InputGroupInput
					aria-label="Search commands"
					placeholder="Search commands"
					value={words}
					onChange={(event) => searchWords(event.target.value)}
				/>
			</InputGroup>
			{code ? (
				<Button variant="secondary" className="h-10" onClick={() => searchKey(null)}>
					On {keycapsOf(`[${code}]`)}
					<X data-icon="inline-end" />
				</Button>
			) : (
				<Button
					variant={isRecording ? 'default' : 'outline'}
					className="h-10"
					data-recording-hotkey={isRecording || undefined}
					onClick={isRecording ? recorder.cancelRecording : recorder.startRecording}
				>
					<Keyboard data-icon="inline-start" />
					{isRecording ? 'Press a key…' : 'Find by key'}
				</Button>
			)}
		</div>
	);
}
