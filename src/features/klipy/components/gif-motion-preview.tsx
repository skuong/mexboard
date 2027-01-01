import { cn } from 'cn';
import { useEffect, useRef, useState } from 'react';

function releaseDecoder(video: HTMLVideoElement) {
	video.pause();
	video.removeAttribute('src');
	video.load();
}

export function GifMotionPreview({ src }: { src: string }) {
	const videoRef = useRef<HTMLVideoElement>(null);
	const [isPlaying, setIsPlaying] = useState(false);

	useEffect(() => {
		const video = videoRef.current;
		return () => {
			if (video) releaseDecoder(video);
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
				isPlaying ? 'opacity-100' : 'opacity-0',
			)}
		/>
	);
}
