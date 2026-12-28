/** What each socket method did, in the words Settings shows. Never the clip's content. */
const STEP_DESCRIPTIONS: Record<string, string> = {
	'app.status': 'Checked the status',
	'window.show': 'Showed the window',
	'clip.list': 'Listed clips',
	'clip.get': 'Read a clip',
	'clip.add': 'Copied new text',
	'clip.copy': 'Copied a clip back',
	'clip.setFavorite': 'Pinned or unpinned a clip',
	'clip.delete': 'Deleted a clip',
	'saving.change': 'Paused or resumed saving',
	'settings.list': 'Read the settings',
	'settings.get': 'Read a setting',
	'settings.set': 'Changed a setting',
	'settings.reset': 'Reset a setting',
	'doctor.run': 'Ran the checks',
	'drawing.list': 'Listed drawings',
	'drawing.get': 'Read a drawing',
	'drawing.applyOutline': 'Made or updated slides',
	'drawing.updateSlide': 'Changed a slide',
	'drawing.render': 'Looked at a drawing',
	'drawing.open': 'Opened a drawing',
	'drawing.rename': 'Renamed a drawing',
	'icon.find': 'Searched icons',
	'library.find': 'Searched Excalidraw libraries',
	'library.add': 'Added an Excalidraw library',
	'library.list': 'Listed library items',
	'library.render': 'Looked at library items',
};

export function describeAgentStep(method: string): string {
	return STEP_DESCRIPTIONS[method] ?? method;
}
