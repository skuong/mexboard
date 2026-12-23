import { Button } from '@/components/ui/button';
import type { AddDesktopShortcutError } from '@/features/hotkey/hooks/use-add-desktop-shortcut';

/**
 * Says why the desktop didn't take the keys. When the desktop's own shortcut that uses
 * them has other keys too, offers to take these off it, which only the user may decide.
 */
export function TakeKeysOffer({
	error,
	onTakeKeys,
}: {
	error: AddDesktopShortcutError | null;
	onTakeKeys: () => void;
}) {
	if (!error) return null;

	return (
		<div role="alert" className="flex flex-col gap-2 text-xs text-destructive">
			<span>{error.message}.</span>
			{error.canTakeKeys && (
				<div className="flex items-center justify-between gap-2 text-muted-foreground">
					<span>That shortcut keeps its other keys.</span>
					<Button variant="outline" size="xs" onClick={onTakeKeys}>
						Use them for Mexboard
					</Button>
				</div>
			)}
		</div>
	);
}
