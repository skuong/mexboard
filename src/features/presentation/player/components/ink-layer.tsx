import { usePresentationSessionStore } from '../../stores/presentation-session-store';

/** The presenter's pen lines, drawn in scene coordinates over the slide in every window. */
export function InkLayer() {
	const ink = usePresentationSessionStore((state) => state.shared.ink);
	if (ink.length === 0) return null;
	return (
		<svg
			className="pointer-events-none absolute top-0 left-0 size-px overflow-visible"
			aria-hidden="true"
		>
			{ink.map((stroke, index) => (
				<polyline
					// Lines are only ever added at the end or all cleared, so their place names them.
					// biome-ignore lint/suspicious/noArrayIndexKey: see above.
					key={index}
					points={stroke.points.map(([x, y]) => `${x},${y}`).join(' ')}
					fill="none"
					stroke="#e5484d"
					strokeWidth={4}
					strokeLinecap="round"
					strokeLinejoin="round"
					vectorEffect="non-scaling-stroke"
				/>
			))}
		</svg>
	);
}
