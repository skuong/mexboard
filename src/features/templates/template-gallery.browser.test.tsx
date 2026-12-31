import { emit } from '@tauri-apps/api/event';
import { fetch as tauriFetch } from '@tauri-apps/plugin-http';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { useKeptColorsStore } from '@/features/kept-colors/stores/kept-colors-store';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { drawStrokes, openNewDrawing, WIDE_WINDOW } from '@/test/browser/draw-window';
import { TEMPLATE_FILE_NAME } from '@/test/browser/fake-tauri';
import { useTemplateGalleryStore } from './stores/template-gallery-store';

vi.mock('@tauri-apps/plugin-http', () => ({ fetch: vi.fn() }));

/** Reports its slide the way the player page on mexboard.com does, starting from slide 5. */
const PLAYER_PAGE = `<script>
	let slide = 5;
	const report = () =>
		parent.postMessage({ type: 'mexboard-deck:position', slide, slideCount: 13 }, '*');
	addEventListener('message', ({ data }) => {
		slide += data.command === 'next' ? 1 : -1;
		report();
	});
	report();
</script>`;

const template = (id: string, title: string, field: string, category: string) => ({
	id,
	title,
	description: `${title} in one lesson.`,
	category,
	field,
	slideCount: 13,
	coverUrl: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=',
	playerUrl: `data:text/html,${encodeURIComponent(PLAYER_PAGE)}`,
});

const TEMPLATES = [
	template('star', 'The life of a star', 'Space and physics', 'science'),
	template('noodles', 'Noodle bar pitch', 'Food', 'business'),
];

const gallery = () => page.getByRole('dialog', { name: 'Templates' });
const card = (title: string) => page.getByRole('button', { name: new RegExp(title) });
const slidePosition = () => page.getByText(/ \/ 13$/);
const openedDrawing = () => usePresentationEditorStore.getState().drawingFileName;

function answerWithTemplates() {
	vi.mocked(tauriFetch).mockImplementation(async () => Response.json({ templates: TEMPLATES }));
}

describe('the template gallery', () => {
	beforeEach(() => {
		useTemplateGalleryStore.setState({ open: false });
		answerWithTemplates();
	});

	it('finds templates by category and by words', async () => {
		await openNewDrawing(WIDE_WINDOW);
		await emit('drawing::browse-templates');
		await expect.element(card('The life of a star')).toBeVisible();

		await userEvent.click(page.getByRole('button', { name: 'Business' }));
		await expect.element(card('The life of a star')).not.toBeInTheDocument();
		await expect.element(card('Noodle bar pitch')).toBeVisible();

		await userEvent.click(page.getByRole('button', { name: 'All' }));
		await userEvent.fill(page.getByRole('searchbox', { name: 'Search templates' }), 'space');
		await expect.element(card('Noodle bar pitch')).not.toBeInTheDocument();
		await userEvent.fill(page.getByRole('searchbox', { name: 'Search templates' }), 'zebra');
		await expect.element(page.getByText('No template matches that')).toBeVisible();
	});

	it('plays a template, then opens it as a drawing that keeps its colors', async () => {
		await openNewDrawing(WIDE_WINDOW);
		await emit('drawing::browse-templates');
		await userEvent.click(card('The life of a star'));
		await expect.element(slidePosition()).toHaveTextContent('5 / 13');
		await userEvent.click(page.getByRole('button', { name: 'Next slide' }));
		await expect.element(slidePosition()).toHaveTextContent('6 / 13');
		await userEvent.keyboard('{ArrowLeft}');
		await expect.element(slidePosition()).toHaveTextContent('5 / 13');

		await userEvent.click(page.getByRole('button', { name: 'Use this template' }));
		await expect.poll(openedDrawing).toBe(TEMPLATE_FILE_NAME);
		await expect.element(gallery()).not.toBeInTheDocument();
		expect(useKeptColorsStore.getState().keepsColors).toBe(true);
	});

	it('goes back to the card with Escape, then to the drawing', async () => {
		await openNewDrawing(WIDE_WINDOW);
		await emit('drawing::browse-templates');
		await userEvent.click(card('Noodle bar pitch'));
		await expect.element(page.getByRole('button', { name: 'Use this template' })).toBeVisible();

		await userEvent.keyboard('{Escape}');
		await expect.element(card('Noodle bar pitch')).toHaveFocus();
		await userEvent.keyboard('{Escape}');
		await expect.element(gallery()).not.toBeInTheDocument();
	});

	it('asks about unsaved work before it opens the template', async () => {
		await openNewDrawing(WIDE_WINDOW);
		drawStrokes();
		await emit('drawing::browse-templates');
		await userEvent.click(card('The life of a star'));
		await userEvent.click(page.getByRole('button', { name: 'Use this template' }));
		await userEvent.click(page.getByRole('button', { name: 'Discard' }));
		await expect.poll(openedDrawing).toBe(TEMPLATE_FILE_NAME);
	});

	it('says when it is offline and gets the templates on the next try', async () => {
		vi.mocked(tauriFetch).mockRejectedValue(new Error('offline'));
		await openNewDrawing(WIDE_WINDOW);
		await emit('drawing::browse-templates');
		await expect.element(page.getByText("Couldn't get the templates")).toBeVisible();

		answerWithTemplates();
		await userEvent.click(page.getByRole('button', { name: 'Try again' }));
		await expect.element(card('The life of a star')).toBeVisible();
	});
});
