import { Copy, Palette } from 'lucide-react';
import { commands } from '@/bindings';
import { Button } from '@/components/ui/button';
import { PreviewFrame } from '@/features/clip-preview/components/preview-frame';
import { useClipboardItem } from '@/features/clipboard/hooks/use-clipboard-item';
import { COLOR_FORMATS, convertColor } from '@/utils/color';

/** A large swatch of the copied color, and the color in each format, ready to copy. */
export function ColorPreview() {
	const colorText = useClipboardItem().content ?? '';

	return (
		<PreviewFrame icon={Palette} title="Color">
			<div
				className="h-40 rounded-xl ring-1 ring-foreground/10"
				style={{ backgroundColor: convertColor(colorText, 'hex') ?? undefined }}
			/>
			<ul className="mt-4 divide-y">
				{COLOR_FORMATS.map(({ format, label }) => {
					const converted = convertColor(colorText, format);
					if (!converted) return null;
					return (
						<li key={format} className="flex items-center gap-3 py-2">
							<span className="w-24 text-xs text-muted-foreground">{label}</span>
							<code className="min-w-0 flex-1 truncate text-sm select-text">{converted}</code>
							<Button
								variant="ghost"
								size="icon-sm"
								aria-label={`Copy as ${label}`}
								onClick={() => void commands.writeClipboard(converted)}
							>
								<Copy />
							</Button>
						</li>
					);
				})}
			</ul>
		</PreviewFrame>
	);
}
