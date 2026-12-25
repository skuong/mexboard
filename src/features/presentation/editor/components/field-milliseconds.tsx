import { useId, useState } from 'react';
import { Label } from '@/components/ui/label';

const MAX_MS = 10000;

type FieldMillisecondsProps = {
	label: string;
	valueMs: number;
	onChange: (valueMs: number) => void;
};

/** A labelled number field in seconds that saves milliseconds when it loses focus. */
export function FieldMilliseconds({ label, valueMs, onChange }: FieldMillisecondsProps) {
	const id = useId();
	/** What you are typing, until the field loses focus; otherwise the saved value shows. */
	const [draft, setDraft] = useState<string | null>(null);

	const commit = () => {
		if (draft === null) return;
		setDraft(null);
		const seconds = Number.parseFloat(draft);
		if (Number.isNaN(seconds)) return;
		const nextMs = Math.round(Math.min(Math.max(seconds * 1000, 0), MAX_MS));
		if (nextMs !== valueMs) onChange(nextMs);
	};

	return (
		<div className="flex flex-col gap-1.5">
			<Label htmlFor={id} className="text-xs text-muted-foreground">
				{label}
			</Label>
			<div className="flex h-8 items-center rounded-lg border border-border bg-background pr-2.5 focus-within:ring-2 focus-within:ring-ring/50">
				<input
					id={id}
					inputMode="decimal"
					value={draft ?? formatSeconds(valueMs)}
					onChange={(event) => setDraft(event.target.value)}
					onBlur={commit}
					onKeyDown={(event) => event.key === 'Enter' && commit()}
					className="h-full min-w-0 flex-1 bg-transparent pl-2.5 text-sm text-foreground outline-none"
				/>
				<span className="text-xs text-muted-foreground">s</span>
			</div>
		</div>
	);
}

function formatSeconds(valueMs: number) {
	return String(Math.round(valueMs / 100) / 10);
}
