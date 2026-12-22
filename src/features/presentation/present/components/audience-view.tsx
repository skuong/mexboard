import { useEffect, useState } from 'react';
import { Stage } from '../../player/components/stage';
import type { PreparedShow } from '../../player/lib/prepare-show';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import { presentationActions } from '../lib/presentation-actions';
import { AudienceEndScreen } from './audience-end-screen';

const HINT_MS = 3500;

/** What the room sees: the slide, full screen. A click moves on, a right click goes back. */
export function AudienceView({ show }: { show: PreparedShow }) {
	const position = usePresentationSessionStore((state) => state.shared.position);
	const blackout = usePresentationSessionStore((state) => state.shared.blackout);
	const ended = usePresentationSessionStore((state) => state.shared.ended);
	const [hintShown, setHintShown] = useState(true);

	useEffect(() => {
		const timer = window.setTimeout(() => setHintShown(false), HINT_MS);
		return () => window.clearTimeout(timer);
	}, []);

	return (
		// The keys are handled for the whole window, so the stage is a plain button for the mouse.
		<button
			type="button"
			aria-label="Next"
			className="relative block h-screen w-screen cursor-default select-none"
			onClick={presentationActions.next}
			onContextMenu={(event) => {
				event.preventDefault();
				presentationActions.previous();
			}}
		>
			<Stage show={show} position={position} pointsLaser className="size-full" />
			{ended && <AudienceEndScreen />}
			{blackout && <div className="absolute inset-0 bg-black" />}
			<p
				className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-4 py-2 text-xs text-white/80 transition-opacity duration-700"
				style={{ opacity: hintShown ? 1 : 0 }}
			>
				Click or → for next · P for presenter view · L for laser · Esc to end
			</p>
		</button>
	);
}
