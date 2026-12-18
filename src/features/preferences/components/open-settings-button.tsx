import { Link } from '@tanstack/react-router';
import { Settings } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function OpenSettingsButton() {
	return (
		<Link
			to="/settings"
			aria-label="Settings"
			title="Settings"
			className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'text-muted-foreground')}
		>
			<Settings className="size-5" />
		</Link>
	);
}
