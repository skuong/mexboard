import { handleProblem } from '../lib/public-name-rules';
import { usePublishDialogStore } from '../stores/publish-dialog-store';
import { usePublicProfile } from './use-public-profile';

/** What still stops the details step from moving on, or null when nothing does. */
export function useDetailsProblem(): string | null {
	const { data: profile, isPending } = usePublicProfile();
	const title = usePublishDialogStore((state) => state.form.title.trim());
	const handle = usePublishDialogStore((state) => state.form.handle);
	const displayName = usePublishDialogStore((state) => state.form.displayName.trim());

	if (!title) return 'Give the deck a title.';
	if (isPending) return 'Checking your public name…';
	if (profile) return null;
	if (!handle) return 'Choose your public handle.';
	if (handleProblem(handle)) return 'Fix your public handle.';
	if (!displayName) return 'Add the name shown on your decks.';
	return null;
}
