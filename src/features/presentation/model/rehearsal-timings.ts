/** Time spent on each slide during a rehearsal, by slide index. */
export type RehearsalTimings = Record<number, number>;

export function withTimeOnSlide(
	timings: RehearsalTimings,
	slideIndex: number,
	sinceMs: number,
	nowMs: number,
): RehearsalTimings {
	return { ...timings, [slideIndex]: (timings[slideIndex] ?? 0) + Math.max(nowMs - sinceMs, 0) };
}
