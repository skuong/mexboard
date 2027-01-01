const readableNumber = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });
const CURRENCY_SIGN = /^\p{Sc}$/u;

export function numberWithUnit(value: number, unit: string | null | undefined): string {
	const number = readableNumber.format(value);
	if (!unit) return number;
	return CURRENCY_SIGN.test(unit) ? `${unit}${number}` : `${number}${unit}`;
}
