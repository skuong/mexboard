export function shareInHundred(values: readonly number[]): number[] {
	const total = values.reduce((sum, value) => sum + value, 0);
	const exactShares = values.map((value) => (value / total) * 100);
	const shares = exactShares.map(Math.floor);
	const left = 100 - shares.reduce((sum, share) => sum + share, 0);
	const byLargestRemainder = exactShares
		.map((share, index) => ({ index, remainder: share - Math.floor(share) }))
		.sort((a, b) => b.remainder - a.remainder);
	for (const { index } of byLargestRemainder.slice(0, left)) {
		shares[index] = (shares[index] ?? 0) + 1;
	}
	return shares;
}
