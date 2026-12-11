/** Circuit layouts for the static CircuitDiagram figures (same format as circuits.js). */

/** Lesson 6: the alarm AB + AB̄ + ĀB as specified (top) and simplified to A + B (bottom). */
export const alarmBeforeAfter = {
	width: 480,
	height: 345,
	inputs: [
		{ id: 'A', x: 20, y: 40 },
		{ id: 'B', x: 20, y: 250 },
		{ id: 'A2', x: 20, y: 300, label: 'A' },
		{ id: 'B2', x: 20, y: 330, label: 'B' }
	],
	gates: [
		{ id: 'nA', type: 'NOT', x: 120, y: 115, in: ['A'], via: [60] },
		{ id: 'nB', type: 'NOT', x: 120, y: 220, in: ['B'], via: [70] },
		{ id: 'g1', type: 'AND', x: 260, y: 40, in: ['A', 'B'], via: [170, 190] },
		{ id: 'g2', type: 'AND', x: 260, y: 125, in: ['nA', 'B'], via: [null, 190] },
		{ id: 'g3', type: 'AND', x: 260, y: 210, in: ['A', 'nB'], via: [170] },
		{ id: 'o', type: 'OR', x: 380, y: 125, in: ['g1', 'g2', 'g3'], via: [335, null, 335] },
		{ id: 'o2', type: 'OR', x: 380, y: 315, in: ['A2', 'B2'], via: [330, 330] }
	],
	outputs: [
		{ id: 'F', x: 445, y: 125, from: 'o' },
		{ id: 'F2', x: 445, y: 315, from: 'o2', label: 'F' }
	],
	notes: [
		{ x: 296, y: 32, text: 'AB', cls: 'var blue', anchor: 'start' },
		{ x: 296, y: 117, text: '~AB', cls: 'var blue', anchor: 'start' },
		{ x: 296, y: 202, text: 'A~B', cls: 'var blue', anchor: 'start' },
		{ x: 240, y: 280, text: 'the same alarm, simplified', cls: 'small muted' }
	]
};

/** Lesson 7: the two-level circuit for F = ĀB + B̄C. */
export const sopTwoLevel = {
	width: 470,
	height: 215,
	inputs: [
		{ id: 'A', x: 20, y: 40 },
		{ id: 'B', x: 20, y: 100 },
		{ id: 'C', x: 20, y: 180 }
	],
	gates: [
		{ id: 'nA', type: 'NOT', x: 110, y: 60, in: ['A'], via: [60] },
		{ id: 'nB', type: 'NOT', x: 110, y: 160, in: ['B'], via: [70] },
		{ id: 'a1', type: 'AND', x: 250, y: 70, in: ['nA', 'B'], via: [null, 180] },
		{ id: 'a2', type: 'AND', x: 250, y: 170, in: ['nB', 'C'] },
		{ id: 'o', type: 'OR', x: 370, y: 120, in: ['a1', 'a2'], via: [315, 315] }
	],
	outputs: [{ id: 'F', x: 440, y: 120, from: 'o' }],
	notes: [
		{ x: 110, y: 22, text: 'NOTs', cls: 'small muted' },
		{ x: 250, y: 22, text: 'level 1: AND', cls: 'small muted' },
		{ x: 370, y: 22, text: 'level 2: OR', cls: 'small muted' },
		{ x: 290, y: 60, text: '~AB', cls: 'var blue', anchor: 'start' },
		{ x: 290, y: 160, text: '~BC', cls: 'var blue', anchor: 'start' }
	]
};

/** Lesson 9: an OR gate feeding a NAND gate together with C. */
export const orIntoNand = {
	width: 360,
	height: 150,
	inputs: [
		{ id: 'A', x: 20, y: 40 },
		{ id: 'B', x: 20, y: 80 },
		{ id: 'C', x: 20, y: 125 }
	],
	gates: [
		{ id: 'o', type: 'OR', x: 130, y: 60, in: ['A', 'B'], via: [80, 80] },
		{ id: 'n', type: 'NAND', x: 260, y: 90, in: ['o', 'C'], via: [195, 215] }
	],
	outputs: [{ id: 'Y', x: 330, y: 90, from: 'n', label: '?' }]
};

/** Lesson 9: three NOR gates, the first two with their inputs tied together. */
export const threeNors = {
	width: 400,
	height: 180,
	inputs: [
		{ id: 'A', x: 30, y: 40 },
		{ id: 'B', x: 30, y: 140 }
	],
	gates: [
		{ id: 'g1', type: 'NOR', x: 150, y: 40, in: ['A', 'A'], via: [95, 95] },
		{ id: 'g2', type: 'NOR', x: 150, y: 140, in: ['B', 'B'], via: [95, 95] },
		{ id: 'g3', type: 'NOR', x: 290, y: 90, in: ['g1', 'g2'] }
	],
	outputs: [{ id: 'Y', x: 370, y: 90, from: 'g3', label: '?' }]
};

/** Lesson 9: ABCD as a chain of three ANDs (depth 3) and as a tree (depth 2). */
export const andChainTree = {
	width: 440,
	height: 290,
	inputs: [
		{ id: 'A', x: 20, y: 35 },
		{ id: 'B', x: 20, y: 55 },
		{ id: 'C', x: 20, y: 85 },
		{ id: 'D', x: 20, y: 115 },
		{ id: 'A2', x: 20, y: 180, label: 'A' },
		{ id: 'B2', x: 20, y: 200, label: 'B' },
		{ id: 'C2', x: 20, y: 250, label: 'C' },
		{ id: 'D2', x: 20, y: 270, label: 'D' }
	],
	gates: [
		{ id: 'c1', type: 'AND', x: 110, y: 45, in: ['A', 'B'] },
		{ id: 'c2', type: 'AND', x: 200, y: 75, in: ['c1', 'C'], via: [155] },
		{ id: 'c3', type: 'AND', x: 290, y: 105, in: ['c2', 'D'], via: [245] },
		{ id: 't1', type: 'AND', x: 110, y: 190, in: ['A2', 'B2'] },
		{ id: 't2', type: 'AND', x: 110, y: 260, in: ['C2', 'D2'] },
		{ id: 't3', type: 'AND', x: 220, y: 225, in: ['t1', 't2'], via: [165, 180] }
	],
	outputs: [
		{ id: 'Y1', x: 358, y: 105, from: 'c3', label: '' },
		{ id: 'Y2', x: 288, y: 225, from: 't3', label: '' }
	],
	notes: [
		{ x: 360, y: 100, text: 'depth 3', cls: 'red', anchor: 'start' },
		{ x: 360, y: 120, text: '30 ps', cls: 'small muted', anchor: 'start' },
		{ x: 290, y: 220, text: 'depth 2', cls: 'green', anchor: 'start' },
		{ x: 290, y: 240, text: '20 ps', cls: 'small muted', anchor: 'start' }
	]
};

/** Mixed problems: five NAND gates G1, G2, G3 and the two outputs X, Y. */
export const fiveNands = {
	width: 520,
	height: 280,
	inputs: [
		{ id: 'A', x: 30, y: 50 },
		{ id: 'B', x: 30, y: 170 }
	],
	gates: [
		{ id: 'g1', type: 'NAND', x: 150, y: 110, in: ['A', 'B'], via: [90, 90] },
		{ id: 'g2', type: 'NAND', x: 280, y: 50, in: ['A', 'g1'], via: [230, 205] },
		{ id: 'g3', type: 'NAND', x: 280, y: 170, in: ['g1', 'B'], via: [205, 230] },
		{ id: 'g4', type: 'NAND', x: 410, y: 110, in: ['g2', 'g3'] },
		{ id: 'g5', type: 'NAND', x: 410, y: 240, in: ['g1', 'g1'], via: [205, 205] }
	],
	outputs: [
		{ id: 'X', x: 480, y: 110, from: 'g4' },
		{ id: 'Y', x: 480, y: 240, from: 'g5' }
	],
	notes: [
		{ x: 148, y: 82, text: 'G₁', cls: 'muted' },
		{ x: 278, y: 22, text: 'G₂', cls: 'muted' },
		{ x: 278, y: 142, text: 'G₃', cls: 'muted' }
	]
};

/** Lesson 11: a gated D latch, an SR latch driven by S = DE and R = D̄E. */
export const gatedDLatch = {
	width: 470,
	height: 200,
	inputs: [
		{ id: 'D', x: 20, y: 50 },
		{ id: 'E', x: 20, y: 160 }
	],
	gates: [
		{ id: 'nD', type: 'NOT', x: 110, y: 140, in: ['D'], via: [60] },
		{ id: 'aS', type: 'AND', x: 210, y: 60, in: ['D', 'E'], via: [null, 165] },
		{ id: 'aR', type: 'AND', x: 210, y: 150, in: ['nD', 'E'] }
	],
	boxes: [
		{
			x: 300, y: 30, w: 90, h: 150, label: 'SR latch',
			ins: [
				{ label: 'S', y: 60, from: 'aS' },
				{ label: 'R', y: 150, from: 'aR' }
			],
			outs: [
				{ id: 'q', label: 'Q', y: 60 },
				{ id: 'nq', label: '~Q', y: 150 }
			]
		}
	],
	outputs: [
		{ id: 'Q', x: 440, y: 60, from: 'q' },
		{ id: 'nQ', x: 440, y: 150, from: 'nq', label: '~Q' }
	],
	notes: [
		{ x: 266, y: 52, text: 'DE', cls: 'var blue' },
		{ x: 266, y: 142, text: '~DE', cls: 'var blue' }
	]
};
