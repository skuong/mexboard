import { useFormatForAria, useFormatForDisplay } from '@tanstack/react-hotkeys';
import { Link } from '@tanstack/react-router';
import { Settings } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';
import { cn } from '@/lib/utils';

export function OpenSettingsButton() {
	const { hotkeys } = useHotkeysConfig();
	const formatForDisplay = useFormatForDisplay();
	const formatForAria = useFormatForAria();

	return (
		<Link
			to="/settings"
			aria-label="Settings"
			aria-keyshortcuts={formatForAria(hotkeys.openSettings)}
			title={`Settings (${formatForDisplay(hotkeys.openSettings)})`}
			className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'text-muted-foreground')}
		>
			<Settings className="size-5" />
		</Link>
	);
}
