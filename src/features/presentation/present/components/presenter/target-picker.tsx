import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { usePresenterTargetStore } from '../../stores/presenter-target-store';

const TARGETS = [5, 10, 15, 20, 30, 45, 60];
const NO_TARGET = 'none';

/** "of 20:00", or "Set a target", which opens a short list of talk lengths. */
export function TargetPicker() {
	const targetMinutes = usePresenterTargetStore((state) => state.targetMinutes);
	const setTargetMinutes = usePresenterTargetStore((state) => state.setTargetMinutes);

	return (
		<DropdownMenu>
			<DropdownMenuTrigger className="rounded-md px-1.5 py-0.5 text-sm text-muted-foreground hover:bg-muted">
				{targetMinutes ? `of ${targetMinutes}:00` : 'Set a target'}
			</DropdownMenuTrigger>
			<DropdownMenuContent align="center" className="w-44">
				<DropdownMenuRadioGroup
					value={targetMinutes ? String(targetMinutes) : NO_TARGET}
					onValueChange={(value) => setTargetMinutes(value === NO_TARGET ? null : Number(value))}
				>
					<DropdownMenuRadioItem value={NO_TARGET}>No target</DropdownMenuRadioItem>
					{TARGETS.map((minutes) => (
						<DropdownMenuRadioItem key={minutes} value={String(minutes)}>
							{minutes} minutes
						</DropdownMenuRadioItem>
					))}
				</DropdownMenuRadioGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
