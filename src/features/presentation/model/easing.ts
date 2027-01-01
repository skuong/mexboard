export const EASINGS = ['automatic', 'easeInOut', 'easeOut', 'easeIn', 'spring', 'linear'] as const;
export type Easing = (typeof EASINGS)[number];

export const SETTLING_EASINGS = EASINGS.filter((easing) => easing !== 'spring');
export type SettlingEasing = Exclude<Easing, 'spring'>;
