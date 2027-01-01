import type { KeyboardEvent } from 'react';
import { ComboboxSearch } from '@/components/ui/combobox';
import { latinCharacterFor } from '../lib/latin-key';

export function FontSearch() {
	return (
		<div className="p-2.5">
			<ComboboxSearch
				placeholder="Search fonts"
				aria-label="Search fonts"
				onKeyDown={typeLatinInstead}
			/>
		</div>
	);
}

function typeLatinInstead(event: KeyboardEvent<HTMLInputElement>) {
	if (event.ctrlKey || event.altKey || event.metaKey) return;
	const character = latinCharacterFor(event);
	if (character === null) return;
	event.preventDefault();
	const input = event.currentTarget;
	const { selectionStart, selectionEnd, value } = input;
	input.setRangeText(
		character,
		selectionStart ?? value.length,
		selectionEnd ?? value.length,
		'end',
	);
	input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText' }));
}
