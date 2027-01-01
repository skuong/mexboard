import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

type KhmerFilterProps = {
	onlyKhmer: boolean;
	onChange: (onlyKhmer: boolean) => void;
};

export function KhmerFilter({ onlyKhmer, onChange }: KhmerFilterProps) {
	return (
		<ToggleGroup
			aria-label="Which fonts to list"
			className="px-2.5 pb-2"
			spacing={1}
			size="sm"
			value={[onlyKhmer ? 'khmer' : 'all']}
			onValueChange={([list]) => list && onChange(list === 'khmer')}
		>
			<ToggleGroupItem value="khmer">Khmer</ToggleGroupItem>
			<ToggleGroupItem value="all">All fonts</ToggleGroupItem>
		</ToggleGroup>
	);
}
