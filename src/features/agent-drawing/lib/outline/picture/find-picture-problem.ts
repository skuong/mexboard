import { PictureProblem } from './picture-problem';

export function findPictureProblem(checkPicture: () => string | null): string | null {
	try {
		return checkPicture();
	} catch (error) {
		if (error instanceof PictureProblem) return error.message;
		throw error;
	}
}
