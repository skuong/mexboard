import { cssEasing, type EasedMotion } from './easing-curve';

type FadeOptions = {
	isOvertaken: () => boolean;
	whileDark: () => void;
};

export async function fadeThroughBlack(
	blackCover: HTMLElement,
	{ durationMs, curve }: EasedMotion,
	{ isOvertaken, whileDark }: FadeOptions,
) {
	const timing = {
		duration: durationMs / 2,
		easing: cssEasing(curve),
		fill: 'forwards',
	} as const;
	const darkness = Number(getComputedStyle(blackCover).opacity);
	const darken = blackCover.animate([{ opacity: darkness }, { opacity: 1 }], timing);
	await darken.finished;
	if (isOvertaken()) return darken.cancel();

	whileDark();
	const lighten = blackCover.animate([{ opacity: 1 }, { opacity: 0 }], timing);
	darken.cancel();
	await lighten.finished;
	lighten.cancel();
}
