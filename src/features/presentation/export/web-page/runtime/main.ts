/**
 * The player inside an exported web page. It is bundled into the page as one
 * script, so it uses the app's own stage code and nothing from React or Tauri.
 */
import { isSamePosition } from '../../../model/deck-position';
import { createStageCamera } from '../../../player/lib/stage-camera';
import { createStagePlayback } from '../../../player/lib/stage-playback';
import { DECK_ELEMENT_ID, type WebPageDeck } from '../web-page-deck';
import { buildStage } from './build-stage';
import { listenForDeckControls } from './deck-controls';
import { positionAfter, positionFromHash, slideHash } from './deck-navigation';
import { createSlideCounter } from './slide-counter';

const deck: WebPageDeck = JSON.parse(document.getElementById(DECK_ELEMENT_ID)?.textContent ?? '');
const nodes = buildStage(deck.layers);
const camera = createStageCamera(() => nodes);
const playback = createStagePlayback(() => nodes.world, camera, deck.slides, deck.morphs);
const counter = document.getElementById('counter');
const showSlideNumber = counter ? createSlideCounter(counter, deck.slides.length) : () => {};

let position = positionFromHash(deck.slides, window.location.hash);
playback.moveTo(position, false);
new ResizeObserver(() => camera.refresh()).observe(nodes.viewport);

listenForDeckControls((command) => {
	if (command === 'fullScreen') {
		void toggleFullScreen();
		return;
	}
	const next = positionAfter(deck.slides, position, command);
	if (isSamePosition(next, position)) return;
	position = next;
	playback.moveTo(position, true);
	history.replaceState(null, '', slideHash(position));
	showSlideNumber(position);
});

function toggleFullScreen() {
	return document.fullscreenElement
		? document.exitFullscreen()
		: document.documentElement.requestFullscreen();
}
