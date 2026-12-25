import { SettingsGroup } from '@/features/preferences/components/settings-group';
import type { CommandId } from '../commands';
import { CommandKeyRow } from './command-key-row';

/** The commands found, in their groups. */
export function CommandList({ groups }: { groups: [string, CommandId[]][] }) {
	if (groups.length === 0) {
		return <p className="p-3 text-sm text-muted-foreground">Nothing uses that yet.</p>;
	}
	return (
		<div className="gap-5 space-y-5 @3xl:columns-2">
			{groups.map(([group, ids]) => (
				<SettingsGroup key={group} title={group} className="break-inside-avoid">
					<ul className="divide-y divide-border">
						{ids.map((id) => (
							<CommandKeyRow key={id} id={id} />
						))}
					</ul>
				</SettingsGroup>
			))}
		</div>
	);
}
