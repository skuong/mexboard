import { createRootRoute, Outlet } from '@tanstack/react-router';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useDrawingJobRunner } from '@/features/agent-drawing/hooks/use-drawing-job-runner';
import { useAppTheme } from '@/features/appearance/hooks/use-app-theme';
import { useStoredSettingChanges } from '@/features/preferences/hooks/use-stored-setting-changes';

export const Route = createRootRoute({
	component: RootComponent,
});

function RootComponent() {
	useStoredSettingChanges();
	useAppTheme();
	useDrawingJobRunner();

	return (
		<TooltipProvider>
			<Outlet />
		</TooltipProvider>
	);
}
