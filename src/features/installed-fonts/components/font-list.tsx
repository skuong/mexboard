import {
	ComboboxCollection,
	ComboboxGroup,
	ComboboxLabel,
	ComboboxList,
} from '@/components/ui/combobox';
import type { FontChoice } from '../lib/drawing-fonts';
import type { FontGroup } from '../lib/font-groups';
import type { OpenDrawingText } from '../lib/open-drawing-text';
import { FontListStatus } from './font-list-status';
import { FontRow } from './font-row';

type FontListProps = {
	drawing: OpenDrawingText;
	onlyKhmer: boolean;
	query: string;
};

export function FontList({ drawing, onlyKhmer, query }: FontListProps) {
	return (
		<>
			<ComboboxList className="flex-initial border-t border-border">
				{(group: FontGroup) => (
					<ComboboxGroup key={group.title} items={group.items}>
						<ComboboxLabel>{group.title}</ComboboxLabel>
						<ComboboxCollection>
							{(font: FontChoice) => <FontRow key={font.id} font={font} drawing={drawing} />}
						</ComboboxCollection>
					</ComboboxGroup>
				)}
			</ComboboxList>
			<FontListStatus onlyKhmer={onlyKhmer} query={query} />
		</>
	);
}
