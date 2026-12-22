const HINTS = [
	['→', 'Next'],
	['P', 'Presenter view'],
	['L', 'Laser'],
	['B', 'Black screen'],
	['Esc', 'End'],
] as const;

/** The keys that work in the room's window, shown as keycaps for the first few seconds. */
export function KeycapHint({ shown }: { shown: boolean }) {
	return (
		<p
			className="pointer-events-none absolute bottom-6 left-1/2 flex items-center gap-4 rounded-full bg-black/75 px-5 py-2.5 text-xs text-white/80 transition-[opacity,translate] duration-700"
			style={{ opacity: shown ? 1 : 0, translate: shown ? '-50% 0' : '-50% 8px' }}
		>
			{HINTS.map(([key, action]) => (
				<span key={key} className="flex items-center gap-1.5">
					<kbd className="min-w-6 rounded-md border border-white/25 bg-white/10 px-1.5 py-0.5 text-center font-sans text-[11px] font-semibold text-white shadow-[inset_0_-1px_0_rgb(255_255_255/0.15)]">
						{key}
					</kbd>
					{action}
				</span>
			))}
		</p>
	);
}
