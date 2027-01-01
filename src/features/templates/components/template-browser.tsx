import { useState } from 'react';
import { useTemplates } from '../hooks/use-templates';
import { ALL_CATEGORIES, findTemplates, knownCategoriesOf } from '../lib/find-templates';
import { PinnedTemplateCard } from './pinned-template-card';
import { TemplateFilterBar } from './template-filter-bar';
import { LoadingTemplates, NoTemplatesFound, TemplatesUnavailable } from './template-list-states';

export function TemplateBrowser() {
	const { data: templates = [], isPending, isError, isFetching, refetch } = useTemplates();
	const [filter, setFilter] = useState({ query: '', category: ALL_CATEGORIES });
	const found = findTemplates(templates, filter);

	if (isError) return <TemplatesUnavailable retrying={isFetching} onRetry={() => void refetch()} />;
	return (
		<>
			<TemplateFilterBar
				filter={filter}
				categories={knownCategoriesOf(templates)}
				onFilterChange={setFilter}
			/>
			{isPending && <LoadingTemplates />}
			{!isPending && found.length === 0 && <NoTemplatesFound />}
			<ul className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-x-7 gap-y-8">
				{found.map((template, index) => (
					<li key={template.id}>
						<PinnedTemplateCard template={template} index={index} />
					</li>
				))}
			</ul>
		</>
	);
}
