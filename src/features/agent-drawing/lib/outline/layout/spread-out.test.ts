import { describe, expect, it } from 'vitest';
import { spreadOut } from './spread-out';

const space = { gap: 10, from: 0, to: 300 };
const labelsAt = (...tops: number[]) => tops.map((wishedTop) => ({ wishedTop, height: 40 }));

describe('spreadOut', () => {
	it('leaves labels that have room where they want to be', () => {
		expect(spreadOut(labelsAt(0, 100, 200), space)).toEqual([0, 100, 200]);
	});

	it('moves labels apart that would overlap', () => {
		expect(spreadOut(labelsAt(100, 105, 110), space)).toEqual([100, 150, 200]);
	});

	it('moves labels up when the last one would leave the space', () => {
		expect(spreadOut(labelsAt(250, 290), space)).toEqual([210, 260]);
	});
});
