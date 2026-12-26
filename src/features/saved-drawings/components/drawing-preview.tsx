import { LineSquiggle } from 'lucide-react';
import { useState } from 'react';
import type { DrawingFile } from '@/bindings';
import { cn } from '@/lib/utils';
import { imageProtocolUrl } from '@/utils/image-protocol-url';

/** The drawing's saved picture, or a placeholder while it has none. */
export function DrawingPreview({ drawing }: { drawing: DrawingFile }) {
	const src = imageProtocolUrl('/drawing', { name: drawing.fileName, v: drawing.modifiedAt });
	const [failedSrc, setFailedSrc] = useState<string | null>(null);
	const hasPreview = failedSrc !== src;

	return (
		<span
			className={cn(
				'flex aspect-video w-full items-center justify-center border-b border-accent',
				hasPreview ? 'bg-white' : 'bg-muted',
			)}
		>
			{hasPreview ? (
				<img
					src={src}
					alt=""
					loading="lazy"
					draggable={false}
					className="size-full object-contain"
					onError={() => setFailedSrc(src)}
				/>
			) : (
				<LineSquiggle className="size-10 text-muted-foreground" />
			)}
		</span>
	);
}
