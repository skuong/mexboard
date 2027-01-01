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

export function knownCategoriesOf(templates: readonly Template[]) {
	const used = new Set(templates.map(({ category }) => category));
	return Object.entries(CATEGORY_LABELS)
		.filter(([id]) => used.has(id))
		.map(([id, label]) => ({ id, label }));
}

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
