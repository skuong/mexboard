import { ChevronLeft, ChevronRight, Square } from 'lucide-react';
import { motion } from 'motion/react';
import type { CSSProperties } from 'react';
import { Button } from '@/components/ui/button';
import { revealTransition } from '@/lib/motion-tokens';
import { holdPreview, stepPreview, stopPreview } from './preview-control';

type PreviewControlsProps = {
	/** Where in the slide the preview is, such as "Click 2 of 3". */
	where: string;
	style: CSSProperties;
};

/** Under the previewed slide: where the preview is, and how to step or stop it. */
export function PreviewControls({ where, style }: PreviewControlsProps) {
	const step = (direction: -1 | 1) => {
		holdPreview();
		stepPreview(direction);
	};

	return (
		<motion.div
			className="pointer-events-auto absolute z-[5] flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-xl border bg-popover p-1 pl-3 text-xs text-popover-foreground shadow-md"
			style={style}
			initial={{ opacity: 0, y: 8 }}
			animate={{ opacity: 1, y: 0 }}
			exit={{ opacity: 0, y: 8 }}
			transition={revealTransition}
		>
			<span className="size-2 animate-pulse rounded-full bg-red-500" aria-hidden />
			<span className="mr-1">Previewing · {where}</span>
			<Button variant="ghost" size="icon-sm" aria-label="Back one click" onClick={() => step(-1)}>
				<ChevronLeft />
			</Button>
			<Button variant="ghost" size="icon-sm" aria-label="Forward one click" onClick={() => step(1)}>
				<ChevronRight />
			</Button>
			<Button variant="secondary" size="sm" onClick={stopPreview}>
				<Square data-icon="inline-start" className="fill-current" />
				Stop
			</Button>
		</motion.div>
	);
}
