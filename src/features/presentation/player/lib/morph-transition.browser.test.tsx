import { afterEach, beforeEach, expect, it } from 'vitest';
import { buildDeck } from '../../model/deck';
import { frame } from '../../model/testing/scene-fixtures';
import { playMorph, type RunningMorph } from './morph-transition';

const [oldSlide, newSlide] = buildDeck([frame('old', { x: 0 }), frame('new', { x: 2000 })]);
const SLOW_ENOUGH_TO_LOOK = { durationMs: 10_000, curve: [0, 0, 1, 1] as const };

let world: HTMLElement;
let morph: RunningMorph;

const layerOn = (frameId: string, morphId: string, left: number, color: string) =>
	`<div data-frame-id="${frameId}" data-morph-id="${morphId}"
		style="position: absolute; left: ${left}px; top: 0; width: 100px; height: 100px">
		<svg><rect fill="${color}" /></svg>
	</div>`;

beforeEach(() => {
	world = document.createElement('div');
	world.innerHTML = [
		layerOn('old', 'old-background', 0, 'navy'),
		layerOn('old', 'old-box', 0, 'red'),
		layerOn('new', 'new-background', 2000, 'navy'),
		layerOn('new', 'new-box', 2400, 'red'),
	].join('');
	document.body.append(world);
	if (!oldSlide || !newSlide) throw new Error('The deck needs two slides.');
	const pairs = ['background', 'box'].map((name) => ({
		fromId: `old-${name}`,
		toId: `new-${name}`,
	}));
	morph = playMorph(world, oldSlide, newSlide, pairs, SLOW_ENOUGH_TO_LOOK);
});

afterEach(() => {
	morph.cancel();
	world.remove();
});

const opacityOf = (morphId: string) => {
	const layer = world.querySelector(`[data-morph-id="${morphId}"]`);
	return layer && getComputedStyle(layer).opacity;
};
const copiesOf = (color: string) =>
	world.querySelectorAll(`div:not([data-morph-id]) > div:not([data-morph-id]) [fill="${color}"]`);

it('keeps a shape that looks the same in place, with no copy that could cover the slide', () => {
	expect(opacityOf('new-background')).toBe('1');
	expect(copiesOf('navy')).toHaveLength(0);
});

it('moves copies of a shape that changes place, and hides the real one until the end', () => {
	expect(opacityOf('new-box')).toBe('0');
	expect(copiesOf('red')).toHaveLength(2);
	morph.cancel();
	expect(opacityOf('new-box')).toBe('1');
	expect(copiesOf('red')).toHaveLength(0);
});
