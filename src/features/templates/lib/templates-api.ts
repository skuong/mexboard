import { fetch as tauriFetch } from '@tauri-apps/plugin-http';
import { z } from 'zod';

export const API_BASE_URL = import.meta.env.VITE_BETTER_AUTH_BASE_URL;

const templateSchema = z.object({
	id: z.string(),
	title: z.string(),
	description: z.string(),
	category: z.string(),
	field: z.string(),
	slideCount: z.number(),
	coverUrl: z.url(),
	playerUrl: z.url(),
});

const templateListSchema = z.object({ templates: z.array(templateSchema) });

export type Template = z.infer<typeof templateSchema>;

/** The templates anyone can use, signed in or not. */
export async function listTemplates(): Promise<Template[]> {
	const response = await tauriFetch(`${API_BASE_URL}/api/templates`);
	if (!response.ok) throw new Error(`The server refused (${response.status})`);
	return templateListSchema.parse(await response.json()).templates;
}
