import { Braces, Code, Type, WrapText } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CountFact } from '@/features/clip-preview/components/fact';
import { PreviewFrame } from '@/features/clip-preview/components/preview-frame';
import { PreviewToggle } from '@/features/clip-preview/components/preview-toggle';
import { indentedJson, textFacts } from '@/features/clip-preview/utils/text-facts';
import { SearchHighlightedText } from '@/features/clipboard/components/search-highlighted-text';
import { useClipboardItem } from '@/features/clipboard/hooks/use-clipboard-item';
import { cn } from '@/utils/cn';

/** More than this shows behind "Show all", so a pasted log can't freeze the window. */
const FIRST_SHOWN_CHARACTERS = 100_000;

/** The clip's whole text, with its search words highlighted. JSON shows indented. */
export function TextPreview() {
	const text = useClipboardItem().content ?? '';
	const json = useMemo(() => indentedJson(text), [text]);
	const facts = useMemo(() => textFacts(text), [text]);
	const [wrapsLines, setWrapsLines] = useState(true);
	const [isMonospace, setIsMonospace] = useState(json !== null);
	const [showsAll, setShowsAll] = useState(false);

	const shownText = json ?? text;
	const isCut = !showsAll && shownText.length > FIRST_SHOWN_CHARACTERS;

	return (
		<PreviewFrame
			icon={json ? Braces : Type}
			title={json ? 'JSON' : 'Text'}
			tools={
				<>
					<PreviewToggle label="Wrap lines" pressed={wrapsLines} onPressedChange={setWrapsLines}>
						<WrapText />
					</PreviewToggle>
					<PreviewToggle label="Monospace" pressed={isMonospace} onPressedChange={setIsMonospace}>
						<Code />
					</PreviewToggle>
				</>
			}
			facts={
				<>
					<CountFact count={facts.characters} noun="character" />
					<CountFact count={facts.words} noun="word" />
					<CountFact count={facts.lines} noun="line" />
				</>
			}
		>
			<pre
				className={cn(
					'text-sm leading-relaxed text-foreground select-text',
					wrapsLines ? 'whitespace-pre-wrap wrap-break-word' : 'whitespace-pre',
					isMonospace ? 'font-mono text-[0.8rem]' : 'font-[inherit]',
				)}
			>
				<SearchHighlightedText
					text={isCut ? shownText.slice(0, FIRST_SHOWN_CHARACTERS) : shownText}
				/>
			</pre>
			{isCut && (
				<button
					type="button"
					className="mt-3 text-sm font-medium underline underline-offset-4"
					onClick={() => setShowsAll(true)}
				>
					Show all {shownText.length.toLocaleString()} characters
				</button>
			)}
		</PreviewFrame>
	);
}
