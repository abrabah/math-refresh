/** Circuit layouts for the CircuitSim demos in lessons 09 and 10. */

export const nandNot = {
	width: 320,
	height: 110,
	inputs: [{ id: 'A', x: 40, y: 55 }],
	gates: [{ id: 'g1', type: 'NAND', x: 160, y: 55, in: ['A', 'A'], via: [100, 100] }],
	outputs: [{ id: 'Y', x: 270, y: 55, from: 'g1' }]
};

export const nandAnd = {
	width: 440,
	height: 130,
	inputs: [
		{ id: 'A', x: 40, y: 45 },
		{ id: 'B', x: 40, y: 95 }
	],
	gates: [
		{ id: 'g1', type: 'NAND', x: 150, y: 70, in: ['A', 'B'] },
		{ id: 'g2', type: 'NAND', x: 280, y: 70, in: ['g1', 'g1'], via: [225, 225] }
	],
	outputs: [{ id: 'Y', x: 390, y: 70, from: 'g2' }]
};

export const nandOr = {
	width: 460,
	height: 180,
	inputs: [
		{ id: 'A', x: 40, y: 40 },
		{ id: 'B', x: 40, y: 140 }
	],
	gates: [
		{ id: 'g1', type: 'NAND', x: 150, y: 40, in: ['A', 'A'], via: [100, 100] },
		{ id: 'g2', type: 'NAND', x: 150, y: 140, in: ['B', 'B'], via: [100, 100] },
		{ id: 'g3', type: 'NAND', x: 290, y: 90, in: ['g1', 'g2'] }
	],
	outputs: [{ id: 'Y', x: 400, y: 90, from: 'g3' }]
};

export const nandXor = {
	width: 580,
	height: 220,
	inputs: [
		{ id: 'A', x: 40, y: 50 },
		{ id: 'B', x: 40, y: 170 }
	],
	gates: [
		{ id: 'g1', type: 'NAND', x: 150, y: 110, in: ['A', 'B'], via: [90, 90], label: '1' },
		{ id: 'g2', type: 'NAND', x: 280, y: 50, in: ['A', 'g1'], via: [230, 205], label: '2' },
		{ id: 'g3', type: 'NAND', x: 280, y: 170, in: ['g1', 'B'], via: [205, 230], label: '3' },
		{ id: 'g4', type: 'NAND', x: 410, y: 110, in: ['g2', 'g3'], label: '4' }
	],
	outputs: [{ id: 'Y', x: 520, y: 110, from: 'g4' }]
};

/** F = AB + B'C */
export const mystery = {
	width: 540,
	height: 230,
	inputs: [
		{ id: 'A', x: 40, y: 40 },
		{ id: 'B', x: 40, y: 110 },
		{ id: 'C', x: 40, y: 200 }
	],
	gates: [
		{ id: 'g1', type: 'AND', x: 200, y: 60, in: ['A', 'B'], via: [115, 140] },
		{ id: 'n1', type: 'NOT', x: 130, y: 150, in: ['B'], via: [80] },
		{ id: 'g2', type: 'AND', x: 260, y: 170, in: ['n1', 'C'], via: [200, 150] },
		{ id: 'g3', type: 'OR', x: 390, y: 115, in: ['g1', 'g2'], via: [300, 330] }
	],
	outputs: [{ id: 'F', x: 490, y: 115, from: 'g3' }]
};

export const halfAdder = {
	width: 420,
	height: 190,
	inputs: [
		{ id: 'A', x: 40, y: 50 },
		{ id: 'B', x: 40, y: 130 }
	],
	gates: [
		{ id: 'x', type: 'XOR', x: 200, y: 60, in: ['A', 'B'], via: [null, 140] },
		{ id: 'a', type: 'AND', x: 200, y: 150, in: ['A', 'B'], via: [110, 140] }
	],
	outputs: [
		{ id: 'S', x: 320, y: 60, from: 'x', label: 'S (sum)' },
		{ id: 'C', x: 320, y: 150, from: 'a', label: 'C (carry)' }
	]
};

export const fullAdder = {
	width: 640,
	height: 280,
	inputs: [
		{ id: 'A', x: 55, y: 50 },
		{ id: 'B', x: 55, y: 110 },
		{ id: 'Cin', x: 55, y: 250 }
	],
	gates: [
		{ id: 'x1', type: 'XOR', x: 170, y: 60, in: ['A', 'B'], via: [null, 120] },
		{ id: 'a1', type: 'AND', x: 170, y: 180, in: ['A', 'B'], via: [95, 120] },
		{ id: 'x2', type: 'XOR', x: 330, y: 80, in: ['x1', 'Cin'], via: [250, 280] },
		{ id: 'a2', type: 'AND', x: 330, y: 140, in: ['x1', 'Cin'], via: [250, 280] },
		{ id: 'o1', type: 'OR', x: 470, y: 165, in: ['a2', 'a1'], via: [400, 420] }
	],
	outputs: [
		{ id: 'S', x: 580, y: 80, from: 'x2' },
		{ id: 'Cout', x: 580, y: 165, from: 'o1' }
	]
};

export const mux2 = {
	width: 530,
	height: 240,
	inputs: [
		{ id: 'D0', x: 40, y: 40, label: 'D₀' },
		{ id: 'D1', x: 40, y: 125, label: 'D₁' },
		{ id: 'S', x: 40, y: 210 }
	],
	gates: [
		{ id: 'nS', type: 'NOT', x: 150, y: 95, in: ['S'], via: [90] },
		{ id: 'a0', type: 'AND', x: 270, y: 60, in: ['D0', 'nS'], via: [null, 215] },
		{ id: 'a1', type: 'AND', x: 270, y: 150, in: ['D1', 'S'], via: [225, 205] },
		{ id: 'o', type: 'OR', x: 390, y: 105, in: ['a0', 'a1'] }
	],
	outputs: [{ id: 'Y', x: 480, y: 105, from: 'o' }]
};

export const decoder2to4 = {
	width: 500,
	height: 310,
	inputs: [
		{ id: 'A1', x: 40, y: 40, label: 'A₁' },
		{ id: 'A0', x: 40, y: 100, label: 'A₀' }
	],
	gates: [
		{ id: 'n1', type: 'NOT', x: 100, y: 70, in: ['A1'], via: [65] },
		{ id: 'n0', type: 'NOT', x: 100, y: 130, in: ['A0'], via: [65] },
		{ id: 'y0', type: 'AND', x: 330, y: 60, in: ['n1', 'n0'], via: [175, 225] },
		{ id: 'y1', type: 'AND', x: 330, y: 130, in: ['n1', 'A0'], via: [175, 200] },
		{ id: 'y2', type: 'AND', x: 330, y: 200, in: ['A1', 'n0'], via: [150, 225] },
		{ id: 'y3', type: 'AND', x: 330, y: 270, in: ['A1', 'A0'], via: [150, 200] }
	],
	outputs: [
		{ id: 'Y0', x: 440, y: 60, from: 'y0', label: 'Y₀' },
		{ id: 'Y1', x: 440, y: 130, from: 'y1', label: 'Y₁' },
		{ id: 'Y2', x: 440, y: 200, from: 'y2', label: 'Y₂' },
		{ id: 'Y3', x: 440, y: 270, from: 'y3', label: 'Y₃' }
	]
};

export const comparator1 = {
	width: 500,
	height: 250,
	inputs: [
		{ id: 'A', x: 40, y: 50 },
		{ id: 'B', x: 40, y: 180 }
	],
	gates: [
		{ id: 'nB', type: 'NOT', x: 150, y: 90, in: ['B'], via: [95] },
		{ id: 'nA', type: 'NOT', x: 150, y: 150, in: ['A'], via: [80] },
		{ id: 'gt', type: 'AND', x: 300, y: 50, in: ['A', 'nB'], via: [240, 200] },
		{ id: 'eq', type: 'XNOR', x: 300, y: 130, in: ['A', 'B'], via: [220, 250] },
		{ id: 'lt', type: 'AND', x: 300, y: 210, in: ['nA', 'B'], via: [200, 250] }
	],
	outputs: [
		{ id: 'G', x: 420, y: 50, from: 'gt', label: 'A > B' },
		{ id: 'E', x: 420, y: 130, from: 'eq', label: 'A = B' },
		{ id: 'L', x: 420, y: 210, from: 'lt', label: 'A < B' }
	]
};
