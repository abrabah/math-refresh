<!--
	@component
	Autonomous equation y' = f(y). Top: the graph of f(y) with the phase line (arrows) on the y-axis.
	Bottom: solution curves y(t). Equilibria are marked: filled = stable, hollow = unstable,
	orange = semi-stable. Each preset has a parameter slider.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { findRoots, solveScalar, fmt } from './ode.js';

	const presets = [
		{
			name: 'Logistic with harvesting',
			tex: (/** @type {number} */ p) => `y' = y(1 - y) - ${fmt(p)}`,
			f: (/** @type {number} */ y, /** @type {number} */ p) => y * (1 - y) - p,
			param: { label: 'h', min: 0, max: 0.4, step: 0.01, value: 0.1 }
		},
		{
			name: 'Allee effect',
			tex: (/** @type {number} */ p) => `y' = 3y(1 - y)(y - ${fmt(p)})`,
			f: (/** @type {number} */ y, /** @type {number} */ p) => 3 * y * (1 - y) * (y - p),
			param: { label: 'a', min: 0, max: 0.9, step: 0.01, value: 0.3 }
		},
		{
			name: 'Pitchfork',
			tex: (/** @type {number} */ p) => `y' = ${fmt(p)}\\,y - y^3`,
			f: (/** @type {number} */ y, /** @type {number} */ p) => p * y - y ** 3,
			param: { label: 'p', min: -1, max: 1.5, step: 0.01, value: 1 }
		}
	];

	let which = $state(0);
	let p = $state(0.1);
	const preset = $derived(presets[which]);
	const f = (/** @type {number} */ y) => preset.f(y, p);
	const Y = 1.5;

	/** equilibria with their type */
	const eqs = $derived.by(() => {
		const g = (/** @type {number} */ y) => preset.f(y, p);
		return findRoots(g, -Y - 0.2, Y + 0.2).map((y) => {
			const d = 1e-4;
			const left = g(y - d);
			const right = g(y + d);
			const type = left > 0 && right < 0 ? 'stable' : left < 0 && right > 0 ? 'unstable' : 'semi';
			return { y, type };
		});
	});
	const fill = (/** @type {string} */ type) =>
		type === 'stable' ? colors.blue : type === 'unstable' ? '#ffffff' : colors.orange;

	/** @param {number} i */
	function choose(i) {
		which = i;
		p = presets[i].param.value;
	}

	/** Chevron arrows along a line, pointing in the direction of f. @param {(y:number)=>[number, number]} at @param {boolean} vertical */
	function arrowData(at, vertical) {
		/** @type {number[]} */ const X = [];
		/** @type {number[]} */ const Yv = [];
		const n = 24;
		for (let i = 0; i < n; i++) {
			const y = -Y + ((i + 0.5) * 2 * Y) / n;
			const v = f(y);
			if (Math.abs(v) < 0.01) continue;
			const s = Math.sign(v) * 0.05;
			const [bx, by] = at(y);
			if (vertical) {
				X.push(bx - 0.12, bx, bx + 0.12, NaN);
				Yv.push(by - s, by + s, by - s, NaN);
			} else {
				X.push(bx - s, bx + s, bx - s, NaN);
				Yv.push(by + 0.04, by, by - 0.04, NaN);
			}
		}
		return { X, Y: Yv };
	}

	/** equilibrium markers, pool of points @param {any} board @param {(y: number) => [number, number]} at */
	function markers(board, at) {
		for (let i = 0; i < 5; i++) {
			board.create(
				'point',
				[() => (eqs[i] ? at(eqs[i].y)[0] : -99), () => (eqs[i] ? at(eqs[i].y)[1] : -99)],
				{
					name: '',
					size: 5,
					strokeColor: colors.ink,
					fillColor: () => (eqs[i] ? fill(eqs[i].type) : '#fff'),
					fixed: true,
					showInfobox: false
				}
			);
		}
	}

	/** @param {any} board */
	function setupF(board) {
		board.create('functiongraph', [f, -Y - 0.2, Y + 0.2], { strokeColor: colors.purple });
		const arrows = board.create('curve', [[0], [0]], {
			strokeColor: colors.red,
			strokeWidth: 2.5,
			fixed: true,
			highlight: false
		});
		arrows.updateDataArray = function () {
			const d = arrowData((y) => [y, 0], false);
			this.dataX = d.X;
			this.dataY = d.Y;
		};
		markers(board, (y) => [y, 0]);
		board.create('text', [Y + 0.05, -0.08, 'y'], { fontSize: 13, fixed: true });
		board.create('text', [0.05, 0.55, 'f(y)'], { fontSize: 13, fixed: true });
	}

	/** @param {any} board */
	function setupT(board) {
		const T = 10;
		const eqLines = board.create('curve', [[0], [0]], {
			strokeColor: colors.gray,
			dash: 2,
			strokeWidth: 1.2,
			fixed: true,
			highlight: false
		});
		eqLines.updateDataArray = function () {
			this.dataX = eqs.flatMap(() => [0, T, NaN]);
			this.dataY = eqs.flatMap((e) => [e.y, e.y, NaN]);
		};
		const sols = board.create('curve', [[0], [0]], {
			strokeColor: colors.blue,
			strokeWidth: 2,
			fixed: true,
			highlight: false
		});
		sols.updateDataArray = function () {
			/** @type {number[]} */ const X = [];
			/** @type {number[]} */ const Yv = [];
			for (let j = 0; j <= 14; j++) {
				const y0 = -1.4 + (j * 2.8) / 14;
				const s = solveScalar((_t, y) => f(y), 0, y0, T, { steps: 300, limit: 3 });
				X.push(...s.t, NaN);
				Yv.push(...s.y, NaN);
			}
			this.dataX = X;
			this.dataY = Yv;
		};
		// phase line at t = -0.8
		board.create(
			'segment',
			[
				[-0.8, -Y],
				[-0.8, Y]
			],
			{ strokeColor: colors.ink, strokeWidth: 1, fixed: true }
		);
		const arrows = board.create('curve', [[0], [0]], {
			strokeColor: colors.red,
			strokeWidth: 2.5,
			fixed: true,
			highlight: false
		});
		arrows.updateDataArray = function () {
			const d = arrowData((y) => [-0.8, y], true);
			this.dataX = d.X;
			this.dataY = d.Y;
		};
		markers(board, (y) => [-0.8, y]);
		board.create('text', [T - 0.3, -0.15, 't'], { fontSize: 13, fixed: true });
	}
</script>

<div class="bar">
	{#each presets as pr, i (i)}
		<button class:active={i === which} onclick={() => choose(i)}>{pr.name}</button>
	{/each}
</div>
<JSXBoard
	bbox={[-1.7, 0.65, 1.7, -0.65]}
	height={230}
	setup={setupF}
	deps={[which, p]}
	caption="The graph of f(y). Arrows show which way y moves: right where f > 0, left where f < 0."
>
	<div class="eq"><Tex math={preset.tex(p)} /></div>
	<Slider
		label={preset.param.label}
		tex
		bind:value={p}
		min={preset.param.min}
		max={preset.param.max}
		step={preset.param.step}
	/>
</JSXBoard>
<JSXBoard
	bbox={[-1.4, 1.6, 10.3, -1.6]}
	height={300}
	setup={setupT}
	deps={[which, p]}
	caption="Solutions y(t) for many starting values, with the phase line on the left. Filled dot: stable. Hollow: unstable. Orange: semi-stable."
/>

<style>
	.bar {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 1.5rem;
		font-family: var(--font-ui);
		font-size: 0.9rem;
	}
	.eq {
		margin-bottom: 0.3rem;
	}
	button {
		padding: 0.2rem 0.7rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
		font: inherit;
	}
	button.active {
		border-color: var(--accent);
		background: color-mix(in srgb, var(--accent) 12%, transparent);
	}
</style>
