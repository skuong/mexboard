/** What a key or click asks the deck to do. */
export type DeckCommand = 'next' | 'previous' | 'first' | 'last' | 'fullScreen';

const KEY_COMMANDS: Record<string, DeckCommand> = {
	ArrowRight: 'next',
	ArrowDown: 'next',
	PageDown: 'next',
	' ': 'next',
	Enter: 'next',
	ArrowLeft: 'previous',
	ArrowUp: 'previous',
	PageUp: 'previous',
	Backspace: 'previous',
	Home: 'first',
	End: 'last',
	f: 'fullScreen',
};

/**
 * Listens for the keys and clicks people use with slides: arrows, space and
 * the clicker's page keys move on or back, F fills the screen. A click moves
 * on; a click with Shift, or a right-click, moves back.
 */
export function listenForDeckControls(onCommand: (command: DeckCommand) => void) {
	window.addEventListener('keydown', (event) => {
		if (event.altKey || event.ctrlKey || event.metaKey) return;
		const command = KEY_COMMANDS[event.key];
		if (!command) return;
		event.preventDefault();
		onCommand(command);
	});
	window.addEventListener('click', (event) => onCommand(event.shiftKey ? 'previous' : 'next'));
	window.addEventListener('contextmenu', (event) => {
		event.preventDefault();
		onCommand('previous');
	});
}
