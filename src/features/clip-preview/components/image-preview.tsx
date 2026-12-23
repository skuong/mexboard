import { ImageIcon, Maximize2, ZoomIn } from 'lucide-react';
import { useState } from 'react';
import { Fact } from '@/features/clip-preview/components/fact';
import { PreviewFrame } from '@/features/clip-preview/components/preview-frame';
import { PreviewToggle } from '@/features/clip-preview/components/preview-toggle';
import { useClipboardItem } from '@/features/clipboard/hooks/use-clipboard-item';
import { cn } from '@/utils/cn';
import { imageProtocolUrl } from '@/utils/image-protocol-url';

/** The image's whole stored picture, fitted to the pane or at its actual size. */
export function ImagePreview() {
	const item = useClipboardItem();
	const [isActualSize, setIsActualSize] = useState(false);
	const size = item.width && item.height ? `${item.width} × ${item.height}` : null;

	return (
		<PreviewFrame
			icon={ImageIcon}
			title={size ? `Image · ${size}` : 'Image'}
			tools={
				<>
					<PreviewToggle
						label="Fit to the pane"
						pressed={!isActualSize}
						onPressedChange={(pressed) => setIsActualSize(!pressed)}
					>
						<Maximize2 />
					</PreviewToggle>
					<PreviewToggle
						label="Actual size"
						pressed={isActualSize}
						onPressedChange={setIsActualSize}
					>
						<ZoomIn />
					</PreviewToggle>
				</>
			}
			facts={size && <Fact value={size} label="pixels" />}
		>
			<div className={cn('min-h-full', !isActualSize && 'grid place-items-center')}>
				<img
					src={imageProtocolUrl('/full', { id: item.id })}
					alt="The copied clip at full size"
					className={cn(isActualSize ? 'max-w-none' : 'max-h-full max-w-full object-contain')}
				/>
			</div>
		</PreviewFrame>
	);
}
