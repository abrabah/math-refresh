/**
 * The modules (subjects) of the course, in recommended order.
 *
 * To add a module: add an entry here and create a folder
 * src/lib/content/<id>/ with lesson files named NN-slug.svx.
 *
 * `icon` is a Lucide icon component (https://lucide.dev/icons), imported below.
 * `color` is the module's accent colour, used for cards and highlights.
 */
import { Blocks, ChartSpline, Grid3x3, Box, Waves, ChartColumn, ToggleRight, AudioWaveform, Cpu } from '@lucide/svelte';

export const modules = [
	{
		id: 'foundations',
		title: 'Foundations',
		subtitle: 'Numbers, algebra, functions & trigonometry',
		description:
			'Everything else stands on this: algebra, functions, exponentials, logs and trig. Rusty here means stuck later, so start here if in doubt.',
		icon: Blocks,
		color: '#e07a5f'
	},
	{
		id: 'calculus',
		title: 'Calculus',
		subtitle: 'Limits, derivatives, integrals & series',
		description:
			'How fast things change, and how much they add up to. Two questions, one toolbox, and most of physics and engineering runs on it.',
		icon: ChartSpline,
		color: '#3d7dd8'
	},
	{
		id: 'linear-algebra',
		title: 'Linear Algebra',
		subtitle: 'Vectors, matrices & transformations',
		description:
			'Many things at once. Vectors and matrices are how computers handle graphics, data, circuits and search engines.',
		icon: Grid3x3,
		color: '#7b61c9'
	},
	{
		id: 'multivariable',
		title: 'Multivariable Calculus',
		subtitle: 'Partial derivatives, multiple integrals & vector fields',
		description:
			'Calculus when the world has more than one dimension: slopes on hillsides, volumes under surfaces, and flow through space.',
		icon: Box,
		color: '#2a9d8f'
	},
	{
		id: 'differential-equations',
		title: 'Differential Equations',
		subtitle: 'Modelling systems that change',
		description:
			'Equations about rates of change. Cooling coffee, swinging bridges and charging capacitors all obey one.',
		icon: Waves,
		color: '#d4a017'
	},
	{
		id: 'probability-statistics',
		title: 'Probability & Statistics',
		subtitle: 'Uncertainty, data & inference',
		description:
			'Reasoning when you can\'t be sure. Why a positive test may mean little, and how much 30 measurements can really tell you.',
		icon: ChartColumn,
		color: '#e76f51'
	},
	{
		id: 'boolean-algebra',
		title: 'Logic & Boolean Algebra',
		subtitle: 'Logic, sets & digital circuits',
		description:
			'The algebra of true and false. It started as philosophy and ended up inside every chip you own.',
		icon: ToggleRight,
		color: '#43aa8b'
	},
	{
		id: 'complex-transforms',
		title: 'Complex Numbers & Transforms',
		subtitle: 'Phasors, Fourier & Laplace',
		description:
			'Imaginary numbers are the easy way to handle anything that oscillates. Then Fourier and Laplace turn hard problems into algebra.',
		icon: AudioWaveform,
		color: '#c44569'
	},
	{
		id: 'numerical-methods',
		title: 'Numerical Methods',
		subtitle: 'Computing answers when formulas run out',
		description:
			'Most real problems have no neat formula. This is how computers get the answer anyway, and how to tell when they\'re wrong.',
		icon: Cpu,
		color: '#577590'
	}
];

/** @param {string} id */
export function getModule(id) {
	return modules.find((m) => m.id === id);
}
