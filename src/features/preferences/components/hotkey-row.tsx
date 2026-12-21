import type { HotkeyChord } from '@tanstack/react-hotkeys';
import { formatForDisplay, useHotkeyRecorder } from '@tanstack/react-hotkeys';
import { RotateCcw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { HOTKEY_META, type HotkeyAction } from '@/features/hotkey/hotkey-actions';
import { cn } from '@/lib/utils';

export function HotkeyRow({
	action,
	hotkey,
	isRecording,
	onStartRecording,
	onStopRecording,
	onSetHotkey,
	onResetHotkey,
}: {
	action: HotkeyAction;
	hotkey: HotkeyChord;
	isRecording: boolean;
	onStartRecording: () => void;
	onStopRecording: () => void;
	onSetHotkey: (action: HotkeyAction, hotkey: HotkeyChord) => void;
	onResetHotkey: (action: HotkeyAction) => void;
}) {
	const meta: { label: string; defaultKey: HotkeyChord; description?: string } =
		HOTKEY_META[action];
	const { label, defaultKey, description } = meta;
	const isCustom = hotkey !== defaultKey;

	const recorder = useHotkeyRecorder({
		onRecord: (recorded: HotkeyChord) => {
			onSetHotkey(action, recorded);
			onStopRecording();
		},
		onCancel: onStopRecording,
	});

	const handleClick = () => {
		if (isRecording) {
			recorder.cancelRecording();
		} else {
			onStartRecording();
			recorder.startRecording();
		}
	};

	const displayText = isRecording
		? recorder.recordedHotkey
			? formatForDisplay(recorder.recordedHotkey)
			: '\u2026'
		: formatForDisplay(hotkey);

	return (
		<div className="flex min-h-12 items-center justify-between gap-3 px-3 py-2.5 group">
			<div className="flex min-w-0 flex-col gap-0.5">
				<span className="text-sm">{label}</span>
				{description && <span className="text-xs text-muted-foreground">{description}</span>}
			</div>

			<div className="flex items-center gap-1">
				{isCustom && !isRecording && (
					<Button
						variant="ghost"
						size="icon-xs"
						onClick={() => onResetHotkey(action)}
						className="opacity-0 group-hover:opacity-100 transition-opacity"
						aria-label={`Reset ${label} to default`}
					>
						<RotateCcw className="size-3" />
					</Button>
				)}

				<Badge
					variant={isRecording ? 'default' : 'outline'}
					className={cn(
						'cursor-pointer select-none font-mono tabular-nums min-w-8 justify-center',
						isRecording && 'animate-pulse',
					)}
					render={<Button onClick={handleClick} data-recording-hotkey={isRecording || undefined} />}
				>
					{displayText}
				</Badge>
			</div>
		</div>
	);
}
