import { createRootRoute, Outlet } from '@tanstack/react-router';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useSystemTheme } from '@/hooks/use-system-theme';

export const Route = createRootRoute({
	component: RootComponent,
});

function RootComponent() {
	// Runs in every window (main and draw) so each one follows the OS theme.
	useSystemTheme();

	return (
		<TooltipProvider>
			<Outlet />
		</TooltipProvider>
	);
}
