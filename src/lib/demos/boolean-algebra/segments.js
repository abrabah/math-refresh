/** Which segments (a–g) a 7-segment display lights for each decimal digit 0–9. */
export const DIGIT_SEGMENTS = [
	'abcdef', // 0
	'bc', // 1
	'abdeg', // 2
	'abcdg', // 3
	'bcfg', // 4
	'acdfg', // 5
	'acdefg', // 6
	'abc', // 7
	'abcdefg', // 8
	'abcdfg' // 9
];

/** Minterms (digits 0–9) where a segment is lit. @param {string} seg */
export const segmentOnes = (seg) => DIGIT_SEGMENTS.flatMap((s, d) => (s.includes(seg) ? [d] : []));

/** BCD inputs 10–15 never occur: don't-cares. */
export const BCD_DONT_CARES = [10, 11, 12, 13, 14, 15];
