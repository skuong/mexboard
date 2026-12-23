import { CirclePause } from 'lucide-react';
import type { SavingChange } from '@/bindings';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useSavingStatus } from '@/features/clipboard/hooks/use-saving-status';
import { describeSavingStatus } from '@/features/clipboard/utils/describe-saving-status';
import { SettingsRow } from '@/features/preferences/components/settings-row';

const PAUSE_CHOICES: { label: string; change: SavingChange }[] = [
	{ label: 'For 15 minutes', change: { kind: 'pauseFor', minutes: 15 } },
	{ label: 'For 1 hour', change: { kind: 'pauseFor', minutes: 60 } },
	{ label: 'Until I turn it back on', change: { kind: 'pauseUntilResumed' } },
];

/** Pauses saving new copies for a while, or skips just the next one. */
export function PauseSavingRow() {
	const { status, changeSaving } = useSavingStatus();
	const isSaving = status?.kind === 'saving';

	return (
		<SettingsRow
			icon={CirclePause}
			label="Pause saving"
			description={status && describeSavingStatus(status)}
		>
			{isSaving ? (
				<DropdownMenu>
					<DropdownMenuTrigger
						render={
							<Button variant="outline" size="sm" className="cursor-pointer">
								Pause
							</Button>
						}
					/>
					<DropdownMenuContent align="end">
						{PAUSE_CHOICES.map(({ label, change }) => (
							<DropdownMenuItem key={label} onClick={() => changeSaving(change)}>
								{label}
							</DropdownMenuItem>
						))}
						<DropdownMenuSeparator />
						<DropdownMenuItem onClick={() => changeSaving({ kind: 'skipNextCopy' })}>
							Skip the next copy
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			) : (
				<Button
					variant="outline"
					size="sm"
					disabled={!status}
					onClick={() => changeSaving({ kind: 'resume' })}
					className="cursor-pointer"
				>
					Resume
				</Button>
			)}
		</SettingsRow>
	);
}
