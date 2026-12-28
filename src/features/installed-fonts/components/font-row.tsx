import { cn } from 'cn';
import { ComboboxItem } from '@/components/ui/combobox';
import { cssFontName } from '../lib/css-font-name';
import type { FontChoice } from '../lib/drawing-fonts';
import { sampleOf } from '../lib/font-sample';
import type { OpenDrawingText } from '../lib/open-drawing-text';

type FontRowProps = { font: FontChoice; drawing: OpenDrawingText };

export function FontRow({ font, drawing }: FontRowProps) {
	const { text, label, inItsOwnFont } = sampleOf(font, drawing);
	return (
		<ComboboxItem
			value={font}
			aria-label={[font.family, label === font.family ? null : label].filter(Boolean).join(', ')}
			// Rows out of sight draw nothing, so the webview loads only the fonts on screen.
			className="h-10.5 py-0 [contain-intrinsic-height:auto_42px] [content-visibility:auto]"
		>
			<span
				className={cn('min-w-0 flex-1 truncate', inItsOwnFont && 'text-lg/10')}
				style={inItsOwnFont ? { fontFamily: cssFontName(font.family) } : undefined}
			>
				{text}
			</span>
			{label && <span className="max-w-2/5 truncate text-xs text-muted-foreground">{label}</span>}
		</ComboboxItem>
	);
}
