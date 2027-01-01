import { numberWithUnit } from '../../outline/layout/charts/number-with-unit';
import type { DrawnSlide, SlideProblem } from '../drawn-slide';
import { textsUnderTitle } from '../outline-words';

const FIGURE = /\p{Nd}[\p{Nd}.,]*\s?(%|percent|million|billion|trillion)|[$€£¥៛]\s?\p{Nd}/iu;
const LINK_OR_YEAR = /https?:\/\/|\p{Nd}{4}/iu;
const SAYS_WHERE_FROM = /source|sample|example|estimate|goal|target|ប្រភព|ឧទាហរណ៍/iu;

export function notesProblems({ outline, notes }: DrawnSlide): SlideProblem[] {
	if (!notes.trim()) {
		return [
			{
				rule: 'missingNotes',
				advice:
					'This slide has no speaker notes. Write what to say in full sentences, then the sources.',
			},
		];
	}
	const figure =
		[outline.title ?? '', ...textsUnderTitle(outline)]
			.map((text) => text.match(FIGURE)?.[0])
			.find(Boolean) ?? firstNumberInChart(outline);
	if (!figure || LINK_OR_YEAR.test(notes) || SAYS_WHERE_FROM.test(notes)) return [];
	return [
		{
			rule: 'unsourcedFigure',
			advice: `The notes don't say where "${figure}" comes from. Name the source and its year, or say that it's a goal, an estimate or an example.`,
		},
	];
}

function firstNumberInChart({ chart }: DrawnSlide['outline']): string | undefined {
	if (!chart) return undefined;
	const values = chart.kind === 'lines' ? chart.series[0]?.values : [chart.values[0]?.value];
	return numberWithUnit(values?.[0] ?? 0, chart.unit);
}
