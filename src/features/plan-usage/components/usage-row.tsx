import type { LucideIcon } from 'lucide-react';
import { SettingsRow } from '@/features/preferences/components/settings-row';
import { warnAboutUsage } from '../lib/warn-about-usage';

type UsageRowProps = {
	icon: LucideIcon;
	label: string;
	description: string;
	used: number;
	limit: number | null;
	format: (amount: number) => string;
};

export function UsageRow({ icon, label, description, used, limit, format }: UsageRowProps) {
	const warning = warnAboutUsage(used, limit);

	return (
		<SettingsRow
			icon={icon}
			label={label}
			description={warning ? `${warning} ${description}` : description}
		>
			<span className="shrink-0 text-sm tabular-nums text-muted-foreground">
				{limit === null ? format(used) : `${format(used)} of ${format(limit)}`}
			</span>
		</SettingsRow>
	);
}
