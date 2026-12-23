import { createRootRoute, Outlet } from '@tanstack/react-router';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useDrawingJobRunner } from '@/features/agent-drawing/hooks/use-drawing-job-runner';
import { useAppTheme } from '@/features/appearance/hooks/use-app-theme';
import { useStoredSettingChanges } from '@/features/preferences/hooks/use-stored-setting-changes';

export const Route = createRootRoute({
	component: RootComponent,
});

function RootComponent() {
	// Run in every window (main and draw), so each one shows the same theme and settings.
	useStoredSettingChanges();
	useAppTheme();
	// Agents' drawing work runs in the window that can do it; see drawing_jobs.
	useDrawingJobRunner();

	return (
		<TooltipProvider>
			<Outlet />
		</TooltipProvider>
	);
}
