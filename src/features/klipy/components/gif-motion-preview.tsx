import { useEffect, useRef, useState } from 'react';
import { cn } from '@/utils/cn';

/**
 * Plays a GIF's small MP4 over its still. Only the GIF being pointed at gets
 * one, so at most one video decodes at a time. A video keeps a single frame
 * in memory, where an animated GIF or WebP keeps them all.
 */
export function GifMotionPreview({ src }: { src: string }) {
	const videoRef = useRef<HTMLVideoElement>(null);
	const [isPlaying, setIsPlaying] = useState(false);

	useEffect(() => {
		const video = videoRef.current;
		return () => {
			if (!video) return;
			// Unmounting alone can leave the decoder and its buffers alive until garbage
			// collection; emptying the source releases them now.
			video.pause();
			video.removeAttribute('src');
			video.load();
		};
	}, []);

	return (
		<video
			ref={videoRef}
			src={src}
			autoPlay
			muted
			loop
			playsInline
			disablePictureInPicture
			preload="auto"
			tabIndex={-1}
			onPlaying={() => setIsPlaying(true)}
			className={cn(
				'pointer-events-none absolute inset-0 size-full object-cover transition-opacity duration-150',
				// Stay invisible until the first frame plays, so the still never flashes black.
				isPlaying ? 'opacity-100' : 'opacity-0',
			)}
		/>
	);
}
