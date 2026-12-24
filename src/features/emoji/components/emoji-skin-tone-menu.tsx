import { type SkinTone, useSkinTone } from 'frimousse';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { InputGroupButton } from '@/components/ui/input-group';
import { useEmojiStore } from '@/features/emoji/stores/emoji-store';

const SKIN_TONE_NAMES: Record<SkinTone, string> = {
	none: 'No skin tone',
	light: 'Light',
	'medium-light': 'Medium light',
	medium: 'Medium',
	'medium-dark': 'Medium dark',
	dark: 'Dark',
};

/** One skin tone for every emoji that has them. Must sit inside the emoji picker. */
export function EmojiSkinToneMenu() {
	const skinTone = useEmojiStore((state) => state.skinTone);
	const setSkinTone = useEmojiStore((state) => state.setSkinTone);
	const [, , variations] = useSkinTone('✋');
	const handInCurrentTone = variations.find((each) => each.skinTone === skinTone)?.emoji ?? '✋';

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={<InputGroupButton size="icon-xs" aria-label="Skin tone" className="text-base" />}
			>
				{handInCurrentTone}
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end">
				<DropdownMenuRadioGroup value={skinTone} onValueChange={setSkinTone}>
					{variations.map((variation) => (
						<DropdownMenuRadioItem key={variation.skinTone} value={variation.skinTone} closeOnClick>
							<span className="text-base">{variation.emoji}</span>
							{SKIN_TONE_NAMES[variation.skinTone]}
						</DropdownMenuRadioItem>
					))}
				</DropdownMenuRadioGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
