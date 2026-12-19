import { describe, expect, it } from 'vitest';
import { buildDeck } from '../../model/deck';
import { animated, element, frame, step } from '../../model/testing/scene-fixtures';
import { planLayers } from './layer-plan';

describe('planLayers', () => {
	it('keeps still neighbours together and gives each animation its own layer', () => {
		const elements = [
			frame('f1'),
			element('a', { frameId: 'f1' }),
			element('b', { frameId: 'f1' }),
			animated('c', 'f1', step('s1')),
			element('d', { frameId: 'f1' }),
			element('outside'),
		];
		const layers = planLayers(elements, buildDeck(elements));
		expect(layers.map((layer) => [layer.stepId, layer.elementIds])).toEqual([
			[null, ['a', 'b']],
			['s1', ['c']],
			[null, ['d']],
		]);
	});

	it('draws a label in its shape’s layer', () => {
		const elements = [
			frame('f1'),
			animated('box', 'f1', step('s1')),
			element('still', { frameId: 'f1' }),
			element('label', { frameId: 'f1', type: 'text', containerId: 'box' }),
		];
		const layers = planLayers(elements, buildDeck(elements));
		expect(layers[0].elementIds).toEqual(['box', 'label']);
		expect(layers[1].elementIds).toEqual(['still']);
	});

	it('starts a new layer on each slide', () => {
		const elements = [
			frame('f1'),
			frame('f2', { x: 2000 }),
			element('a', { frameId: 'f1' }),
			element('b', { frameId: 'f2' }),
		];
		expect(planLayers(elements, buildDeck(elements))).toHaveLength(2);
	});

	it('draws each morphing shape on its own, with its label', () => {
		const elements = [
			frame('f1'),
			element('a', { frameId: 'f1' }),
			element('card', { frameId: 'f1' }),
			element('label', { frameId: 'f1', type: 'text', containerId: 'card' }),
			element('b', { frameId: 'f1' }),
		];
		const layers = planLayers(elements, buildDeck(elements), new Set(['card']));
		expect(layers.map((layer) => [layer.morphId, layer.elementIds])).toEqual([
			[null, ['a']],
			['card', ['card', 'label']],
			[null, ['b']],
		]);
	});
});
