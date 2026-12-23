import { type HotkeyChord, useHotkeyRecorder } from '@tanstack/react-hotkeys';
import { Button } from '@/components/ui/button';

/** Records the next keys pressed. Escape or a second click cancels. */
export function RecordKeysButton({
	label,
	onRecord,
}: {
	label: string;
	onRecord: (keys: HotkeyChord) => void;
}) {
	const recorder = useHotkeyRecorder({ onRecord });

	const toggleRecording = () => {
		if (recorder.isRecording) recorder.cancelRecording();
		else recorder.startRecording();
	};

	return (
		<Button
			variant="ghost"
			size="sm"
			onClick={toggleRecording}
			data-recording-hotkey={recorder.isRecording || undefined}
			className="cursor-pointer"
		>
			{recorder.isRecording ? 'Press the keys you want\u2026' : label}
		</Button>
	);
}
