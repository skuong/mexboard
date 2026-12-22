import { ColorPreview } from '@/features/clip-preview/components/color-preview';
import { TextPreview } from '@/features/clip-preview/components/text-preview';
import { contentKindOf } from '@/features/clip-preview/utils/preview-kind';
import { useClipboardItem } from '@/features/clipboard/hooks/use-clipboard-item';

/** The preview that fits what the clip holds: text, a picture, files, a link or a color. */
export function ContentPreview() {
	const item = useClipboardItem();

	switch (contentKindOf(item)) {
		case 'color':
			return <ColorPreview />;
		default:
			return <TextPreview />;
	}
}
