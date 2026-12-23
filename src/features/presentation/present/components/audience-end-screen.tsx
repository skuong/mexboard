import { motion } from 'motion/react';
import { panelTransition } from '@/lib/motion-tokens';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';

/** What the room sees after the last click: a quiet thank-you with the deck's name. */
export function AudienceEndScreen() {
	const title = usePresentationSessionStore((state) => state.snapshot?.title);
	return (
		<motion.div
			className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black text-white"
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			transition={panelTransition}
		>
			<p className="text-4xl font-semibold">Thanks for watching</p>
			{title && <p className="text-lg text-white/60">{title}</p>}
		</motion.div>
	);
}
