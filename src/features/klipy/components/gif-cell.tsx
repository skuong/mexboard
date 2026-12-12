import { LoaderCircle } from 'lucide-react';
import { memo } from 'react';
import type { Gif } from '@/bindings';
import { GifMotionPreview } from '@/features/klipy/components/gif-motion-preview';
import { useDragGifOut } from '@/features/klipy/hooks/use-drag-gif-out';

type GifCellProps = {
	gif: Gif;
	/** Pointed at or focused: plays its motion preview. */
	isActive: boolean;
	isPasting: boolean;
	/** 1 to 9 when Mod+number pastes this GIF. */
	shortcutNumber?: number;
	onActiveChange: (slug: string, isActive: boolean) => void;
	onPick: (gif: Gif) => void;
};

/** One GIF in the grid: a still picture that animates while pointed at. */
export const GifCell = memo(function GifCell({
	gif,
	isActive,
	isPasting,
	shortcutNumber,
	onActiveChange,
	onPick,
}: GifCellProps) {
	const { pointerHandlers, wasDragged } = useDragGifOut(gif.fileUrl);

	return (
		<button
			type="button"
			title={gif.title}
			aria-label={gif.title}
			onMouseEnter={() => onActiveChange(gif.slug, true)}
			onMouseLeave={() => onActiveChange(gif.slug, false)}
			onFocus={() => onActiveChange(gif.slug, true)}
			onBlur={() => onActiveChange(gif.slug, false)}
			onClick={() => {
				if (!wasDragged()) onPick(gif);
			}}
			{...pointerHandlers}
			style={gif.blurPreview ? { backgroundImage: `url("${gif.blurPreview}")` } : undefined}
			className="relative size-full cursor-pointer select-none overflow-hidden rounded-lg bg-muted bg-cover bg-center outline-none transition-shadow hover:ring-2 hover:ring-ring focus-visible:ring-2 focus-visible:ring-ring"
		>
			<img
				src={gif.stillUrl}
				alt=""
				width={gif.width}
				height={gif.height}
				loading="lazy"
				decoding="async"
				draggable={false}
				className="size-full object-cover"
			/>

			{isActive && gif.previewUrl && <GifMotionPreview src={gif.previewUrl} />}

			{shortcutNumber && (
				<span className="absolute top-1 left-1 rounded bg-background/80 px-1 text-[10px] font-medium text-foreground">
					{shortcutNumber}
				</span>
			)}

			{isPasting && (
				<span className="absolute inset-0 flex items-center justify-center bg-background/60">
					<LoaderCircle className="size-5 animate-spin" />
				</span>
			)}
		</button>
	);
});
