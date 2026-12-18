import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import { presentationActions } from '../lib/presentation-actions';

/** Shown while the drawing is loading, or why it could not be shown. */
export function PresentationStatus() {
	const loadError = usePresentationSessionStore((state) => state.loadError);
	return (
		<div className="flex h-screen flex-col items-center justify-center gap-4 bg-black text-sm text-white/70">
			<p>{loadError ?? 'Getting the slides ready…'}</p>
			{loadError && (
				<button
					type="button"
					className="rounded-full border border-white/30 px-4 py-1.5 text-white hover:bg-white/10"
					onClick={() => void presentationActions.end()}
				>
					Close
				</button>
			)}
		</div>
	);
}
