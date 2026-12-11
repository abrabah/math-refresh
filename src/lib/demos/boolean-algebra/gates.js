/** Gate behaviour and pin geometry shared by the circuit demos. */

/** @type {Record<string, (ins: boolean[]) => boolean>} */
export const GATE_FN = {
	BUF: (i) => i[0],
	NOT: (i) => !i[0],
	AND: (i) => i.every(Boolean),
	OR: (i) => i.some(Boolean),
	NAND: (i) => !i.every(Boolean),
	NOR: (i) => !i.some(Boolean),
	XOR: (i) => i.filter(Boolean).length % 2 === 1,
	XNOR: (i) => i.filter(Boolean).length % 2 === 0
};

/** Offsets (relative to the gate centre) of the input pins. @param {number} count */
export function inputPinOffsets(count) {
	if (count <= 1) return [0];
	if (count === 2) return [-10, 10];
	if (count === 3) return [-13, 0, 13];
	return Array.from({ length: count }, (_, i) => -15 + (30 * i) / (count - 1));
}

export const PIN_IN_X = -25;
export const PIN_OUT_X = 28;

/** Truth-value wire colours. */
export const HOT = '#e05d5d';
export const COLD = '#9aa3b2';
