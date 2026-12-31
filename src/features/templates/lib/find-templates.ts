import type { Template } from './templates-api';

export const ALL_CATEGORIES = 'all';

const CATEGORY_LABELS: Record<string, string> = {
	science: 'Science and maths',
	business: 'Business',
	product: 'Product and data',
	everyday: 'Everyday life',
	society: 'Society and culture',
};

export type TemplateFilter = { query: string; category: string };

/** The categories to pick from. One that only a newer Mexboard knows stays under All. */
export function categoriesOf(templates: readonly Template[]) {
	const used = new Set(templates.map(({ category }) => category));
	return Object.entries(CATEGORY_LABELS)
		.filter(([id]) => used.has(id))
		.map(([id, label]) => ({ id, label }));
}

/** The templates in the category whose text holds every word of the search. */
export function findTemplates(
	templates: readonly Template[],
	{ query, category }: TemplateFilter,
): Template[] {
	const words = query.toLowerCase().split(/\s+/).filter(Boolean);
	return templates.filter((template) => {
		if (category !== ALL_CATEGORIES && template.category !== category) return false;
		const text = `${template.title} ${template.field} ${template.description}`.toLowerCase();
		return words.every((word) => text.includes(word));
	});
}
