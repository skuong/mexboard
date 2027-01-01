import type { OutlinePicture_Serialize } from '@/bindings';
import { PictureProblem } from './picture/picture-problem';
import { type Picture, readPicture } from './picture/read-picture';

const MOST_LABELS = 8;

export function pictureProblem({ drawing, labels = [] }: OutlinePicture_Serialize): string | null {
	try {
		return labelsProblem(
			labels.map(({ part }) => part),
			readPicture(drawing),
		);
	} catch (error) {
		if (error instanceof PictureProblem) return error.message;
		throw error;
	}
}

export function labelsProblem(labeledParts: readonly string[], { shapes }: Picture): string | null {
	if (labeledParts.length > MOST_LABELS) {
		return `a picture can have ${MOST_LABELS} labels, and this one has ${labeledParts.length}.`;
	}
	const partIds = [...new Set(shapes.flatMap((shape) => shape.partIds))];
	const unknownPart = labeledParts.find((part) => !partIds.includes(part));
	if (unknownPart !== undefined) {
		const known = partIds.length > 0 ? `It has: ${partIds.join(', ')}.` : 'No shape has an id.';
		return `the picture has no part with the id "${unknownPart}". ${known}`;
	}
	const repeatedPart = labeledParts.find((part, index) => labeledParts.indexOf(part) !== index);
	return repeatedPart === undefined ? null : `two labels name the part "${repeatedPart}".`;
}
