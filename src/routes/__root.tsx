import { createRootRoute, Outlet } from '@tanstack/react-router';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useDrawingJobRunner } from '@/features/agent-drawing/hooks/use-drawing-job-runner';
import { useSystemTheme } from '@/hooks/use-system-theme';

export const Route = createRootRoute({
	component: RootComponent,
});

function RootComponent() {
	// Runs in every window (main and draw) so each one follows the OS theme.
	useSystemTheme();
	// Agents' drawing work runs in the window that can do it; see drawing_jobs.
	useDrawingJobRunner();

	return (
		<TooltipProvider>
			<Outlet />
		</TooltipProvider>
	);
}
