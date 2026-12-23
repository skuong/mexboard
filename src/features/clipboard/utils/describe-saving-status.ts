import { format, isToday } from 'date-fns';
import type { SavingStatus } from '@/bindings';

/** The line under "Pause saving" in Settings, such as "Paused until 10:45 PM". */
export function describeSavingStatus(status: SavingStatus): string {
	switch (status.kind) {
		case 'saving':
			return 'New copies are added to your history';
		case 'pausedUntil': {
			if (status.untilMs === null) return 'Paused for now';
			const until = new Date(status.untilMs);
			return `Paused until ${format(until, isToday(until) ? 'p' : 'PPp')}`;
		}
		case 'pausedUntilResumed':
			return 'Paused until you turn it back on';
		case 'skippingNextCopy':
			return "Your next copy won't be saved";
	}
}
