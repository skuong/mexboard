import { useInstalledVersion } from '@/features/updates/hooks/use-installed-version';

export function UpdatesHeading() {
	const installedVersion = useInstalledVersion();

	return (
		<div className="flex flex-col gap-0.5">
			<span className="text-sm font-medium">Updates</span>
			<span className="text-xs text-muted-foreground">
				{installedVersion ? `Mexboard ${installedVersion}` : 'Mexboard'}
			</span>
		</div>
	);
}
