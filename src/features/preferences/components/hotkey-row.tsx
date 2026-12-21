import { useFormatForDisplay, useHotkeyRecorder } from '@tanstack/react-hotkeys';
import { RotateCcw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';
import { getHotkeyMeta, type HotkeyAction } from '@/features/hotkey/hotkey-actions';
import { cn } from '@/lib/utils';

/** One shortcut in Settings. Click its keys, then press new ones; Escape cancels. */
export function HotkeyRow({ action }: { action: HotkeyAction }) {
	const { label, defaultKey, description } = getHotkeyMeta(action);
	const { hotkeys, setHotkey, resetHotkey, error, clearError } = useHotkeysConfig();
	const formatForDisplay = useFormatForDisplay();
	const hotkey = hotkeys[action];
	const isCustom = hotkey !== defaultKey;

	// Starting one recorder cancels any other, so only one row records at a time.
	const recorder = useHotkeyRecorder({ onRecord: (recorded) => setHotkey(action, recorded) });
	const { isRecording } = recorder;

	const handleClick = () => {
		if (isRecording) {
			recorder.cancelRecording();
		} else {
			clearError();
			recorder.startRecording();
		}
	};

	return (
		<div className="flex min-h-12 items-center justify-between gap-3 px-3 py-2.5 group">
			<div className="flex min-w-0 flex-col gap-0.5">
				<span className="text-sm">{label}</span>
				{description && <span className="text-xs text-muted-foreground">{description}</span>}
				{error && (
					<span role="alert" className="text-xs text-destructive">
						{error.message}
					</span>
				)}
			</div>

			<div className="flex items-center gap-1">
				{isCustom && !isRecording && (
					<Button
						variant="ghost"
						size="icon-xs"
						onClick={() => resetHotkey(action)}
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
					{isRecording ? '\u2026' : formatForDisplay(hotkey)}
				</Badge>
			</div>
		</div>
	);
}
