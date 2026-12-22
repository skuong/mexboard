import type { Transition } from 'motion/react';

/** One motion language for the drawing window, the slide editor and the presenter. */
export const DURATION = {
	press: 0.08,
	reveal: 0.16,
	panel: 0.22,
	camera: 0.38,
} as const;

export const EASE = {
	out: [0.22, 1, 0.36, 1],
	inOut: [0.65, 0, 0.35, 1],
} as const;

export const SPRING = {
	reorder: { type: 'spring', stiffness: 520, damping: 42, mass: 0.9 },
	indicator: { type: 'spring', stiffness: 420, damping: 36 },
} satisfies Record<string, Transition>;

export const revealTransition: Transition = { duration: DURATION.reveal, ease: EASE.out };
export const panelTransition: Transition = { duration: DURATION.panel, ease: EASE.out };
