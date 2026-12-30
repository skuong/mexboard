/** How an animation's speed changes from its start to its end. */
export const EASINGS = ['automatic', 'easeInOut', 'easeOut', 'easeIn', 'spring', 'linear'] as const;
export type Easing = (typeof EASINGS)[number];

/** The easings that never go past the end and come back. */
export const SETTLING_EASINGS = EASINGS.filter((easing) => easing !== 'spring');
export type SettlingEasing = Exclude<Easing, 'spring'>;
