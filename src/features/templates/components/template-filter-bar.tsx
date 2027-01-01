import { Search } from 'lucide-react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { ALL_CATEGORIES, type TemplateFilter } from '../lib/find-templates';

type TemplateFilterBarProps = {
	filter: TemplateFilter;
	categories: { id: string; label: string }[];
	onFilterChange: (filter: TemplateFilter) => void;
};

export function TemplateFilterBar({ filter, categories, onFilterChange }: TemplateFilterBarProps) {
	return (
		<div className="sticky top-0 z-10 mt-5 mb-8 flex flex-wrap items-center gap-2 rounded-2xl border bg-background p-1.5 shadow-lg">
			<label className="flex min-h-10 flex-[1_1_14rem] items-center gap-2.5 px-3">
				<Search className="size-4.5 text-muted-foreground" aria-hidden="true" />
				<input
					type="search"
					aria-label="Search templates"
					placeholder="Search templates"
					className="min-h-10 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
					value={filter.query}
					onChange={(event) => onFilterChange({ ...filter, query: event.target.value })}
				/>
			</label>
			<ToggleGroup
				aria-label="Category"
				variant="outline"
				size="lg"
				spacing={1}
				className="flex-wrap"
				value={[filter.category]}
				onValueChange={([category = ALL_CATEGORIES]) => onFilterChange({ ...filter, category })}
			>
				{[{ id: ALL_CATEGORIES, label: 'All' }, ...categories].map(({ id, label }) => (
					<ToggleGroupItem
						key={id}
						value={id}
						className="aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
					>
						{label}
					</ToggleGroupItem>
				))}
			</ToggleGroup>
		</div>
	);
}
