<!--
	@component
	Phase portraits of nonlinear planar systems (predator–prey, pendulum, competing species,
	van der Pol, SIR epidemic). Equilibria are found numerically and classified from the
	eigenvalues of the Jacobian. Click to start a trajectory; its time series is shown below.

	<NonlinearPortrait start="pendulum" />
-->
<script>
	import { untrack } from 'svelte';
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { directionFieldData, solveSystem, fmt } from './ode.js';

	/**
	 * @typedef {object} Preset
	 * @property {string} id
	 * @property {string} name
	 * @property {(x: number, y: number, p: number) => [number, number]} F
	 * @property {(p: number) => string} tex
	 * @property {{ label: string, min: number, max: number, step: number, value: number }} param
	 * @property {number[]} bbox
	 * @property {[number, number][]} seeds
	 * @property {[string, string]} axes
	 * @property {number} h
	 * @property {number} steps
	 * @property {boolean} [forwardOnly]
	 * @property {boolean} [noEq]
	 */

	/** @type {Preset[]} */
	const presets = [
		{
			id: 'predator-prey',
			name: 'Predator–prey',
			F: (x, y, p) => [x * (1 - p * x - 0.5 * y), y * (-0.75 + 0.25 * x)],
			tex: (p) => `x' = x(1 - ${fmt(p, 2)}x - 0.5y),\\quad y' = y(-0.75 + 0.25x)`,
			param: {
				label: '\\varepsilon\\ (\\text{prey crowding})',
				min: 0,
				max: 0.3,
				step: 0.01,
				value: 0
			},
			bbox: [-0.6, 7, 10, -0.6],
			seeds: [
				[3, 0.6],
				[3, 1.2],
				[3, 1.6],
				[1, 1]
			],
			axes: ['prey x', 'predators y'],
			h: 0.02,
			steps: 2000
		},
		{
			id: 'pendulum',
			name: 'Pendulum',
			F: (x, y, p) => [y, -Math.sin(x) - p * y],
			tex: (p) => `\\theta' = \\omega,\\quad \\omega' = -\\sin\\theta - ${fmt(p, 2)}\\,\\omega`,
			param: { label: 'c\\ (\\text{damping})', min: 0, max: 1, step: 0.01, value: 0 },
			bbox: [-7.5, 3.4, 7.5, -3.4],
			seeds: [
				[0.5, 0],
				[1.5, 0],
				[2.6, 0],
				[-7, 2.2],
				[7, -2.2],
				[-7, 2.8],
				[7, -2.8],
				[0, 2.02]
			],
			axes: ['angle θ', 'angular velocity ω'],
			h: 0.03,
			steps: 700
		},
		{
			id: 'competition',
			name: 'Competing species',
			F: (x, y, p) => [x * (3 - x - p * y), y * (2 - x - y)],
			tex: (p) => `x' = x(3 - x - ${fmt(p, 2)}y),\\quad y' = y(2 - x - y)`,
			param: { label: 'a\\ (\\text{competition})', min: 0.2, max: 3, step: 0.05, value: 2 },
			bbox: [-0.4, 3.6, 4, -0.4],
			seeds: [
				[0.2, 0.3],
				[0.3, 0.2],
				[3.5, 3],
				[0.5, 3.4],
				[3.8, 0.8],
				[1.2, 1.3],
				[1.3, 1.2]
			],
			axes: ['species x', 'species y'],
			h: 0.02,
			steps: 800
		},
		{
			id: 'van-der-pol',
			name: 'Van der Pol oscillator',
			F: (x, y, p) => [y, p * (1 - x * x) * y - x],
			tex: (p) => `x' = y,\\quad y' = ${fmt(p, 2)}(1 - x^2)\\,y - x`,
			param: { label: '\\mu', min: 0, max: 3, step: 0.05, value: 1 },
			bbox: [-4, 4.5, 4, -4.5],
			seeds: [
				[0.1, 0],
				[3.5, 3.5],
				[-3.5, -3.5]
			],
			axes: ['x', 'y'],
			h: 0.02,
			steps: 1500,
			forwardOnly: true
		},
		{
			id: 'sir',
			name: 'SIR epidemic',
			F: (x, y, p) => [-p * x * y, p * x * y - y],
			tex: (p) => `S' = -${fmt(p, 2)}\\,SI,\\quad I' = ${fmt(p, 2)}\\,SI - I`,
			param: { label: 'R_0', min: 0.5, max: 5, step: 0.05, value: 2.5 },
			bbox: [-0.06, 0.75, 1.06, -0.06],
			seeds: [
				[0.99, 0.01],
				[0.9, 0.1],
				[0.7, 0.02],
				[0.5, 0.3]
			],
			axes: ['susceptible S', 'infected I'],
			h: 0.05,
			steps: 800,
			forwardOnly: true,
			noEq: true
		}
	];

	let { start = 'predator-prey' } = $props();

	let which = $state(
		Math.max(
			0,
			presets.findIndex((p) => p.id === untrack(() => start))
		)
	);
	const pr = $derived(presets[which]);
	let p = $state(untrack(() => presets[which].param.value));
	/** @type {[number, number] | null} */
	let picked = $state(null);

	const F = (/** @type {number} */ _t, /** @type {number[]} */ [x, y]) => pr.F(x, y, p);

	/** numerical Jacobian */
	function jac(/** @type {number} */ x, /** @type {number} */ y) {
		const e = 1e-6;
		const [a1, c1] = pr.F(x + e, y, p);
		const [a0, c0] = pr.F(x - e, y, p);
		const [b1, d1] = pr.F(x, y + e, p);
		const [b0, d0] = pr.F(x, y - e, p);
		return [(a1 - a0) / (2 * e), (b1 - b0) / (2 * e), (c1 - c0) / (2 * e), (d1 - d0) / (2 * e)];
	}

	/** equilibria by Newton's method from a grid of starting points */
	const eqs = $derived.by(() => {
		if (pr.noEq) return [];
		const [x0, y1, x1, y0] = pr.bbox;
		/** @type {{x: number, y: number, type: string}[]} */
		const found = [];
		for (let i = 0; i <= 10; i++) {
			for (let j = 0; j <= 10; j++) {
				let x = x0 + ((x1 - x0) * i) / 10;
				let y = y0 + ((y1 - y0) * j) / 10;
				for (let k = 0; k < 40; k++) {
					const [f, g] = pr.F(x, y, p);
					const [a, b, c, d] = jac(x, y);
					const det = a * d - b * c;
					if (Math.abs(det) < 1e-12) break;
					const dx = (d * f - b * g) / det;
					const dy = (-c * f + a * g) / det;
					x -= dx;
					y -= dy;
					if (Math.abs(dx) + Math.abs(dy) < 1e-12) break;
				}
				const [f, g] = pr.F(x, y, p);
				const inside = x >= x0 && x <= x1 && y >= y0 && y <= y1;
				if (
					inside &&
					Math.hypot(f, g) < 1e-9 &&
					!found.some((q) => Math.hypot(q.x - x, q.y - y) < 1e-4)
				) {
					found.push({ x, y, type: classify(jac(x, y)) });
				}
			}
		}
		return found.slice(0, 8);
	});

	/** @param {number[]} J */
	function classify([a, b, c, d]) {
		const tr = a + d;
		const det = a * d - b * c;
		const disc = tr * tr - 4 * det;
		const e = 1e-7;
		if (det < -e) return 'saddle';
		if (Math.abs(det) <= e) return 'degenerate';
		if (Math.abs(tr) <= e) return 'centre?';
		const s = tr < 0 ? 'stable' : 'unstable';
		return disc < 0 ? `${s} spiral` : `${s} node`;
	}
	const eqColor = (/** @type {string} */ t) =>
		t.startsWith('stable')
			? colors.blue
			: t === 'saddle'
				? colors.orange
				: t.startsWith('unstable')
					? '#ffffff'
					: colors.purple;

	/** @param {number} x @param {number} y */
	function orbit(x, y) {
		const lim = 1e3;
		const fwd = solveSystem(F, 0, [x, y], pr.h, pr.steps, lim);
		const bwd = pr.forwardOnly
			? { x: [[x, y]] }
			: solveSystem(F, 0, [x, y], -pr.h, Math.round(pr.steps / 2), 30);
		const pts = [...bwd.x.reverse(), ...fwd.x.slice(1)];
		return { X: pts.map((q) => q[0]), Y: pts.map((q) => q[1]) };
	}

	const series = $derived.by(() => {
		const s = picked ?? pr.seeds[0];
		return solveSystem(F, 0, [s[0], s[1]], pr.h, pr.steps, 1e3);
	});
	const tMax = $derived(pr.h * pr.steps);
	const yMax = $derived(
		Math.max(1e-6, ...series.x.map((q) => Math.max(Math.abs(q[0]), Math.abs(q[1])))) * 1.1
	);

	/** @param {any} board */
	function setup(board) {
		const field = board.create('curve', [[0], [0]], {
			strokeColor: colors.gray,
			strokeWidth: 1,
			strokeOpacity: 0.6,
			fixed: true,
			highlight: false
		});
		field.updateDataArray = function () {
			const D = directionFieldData((x, y) => pr.F(x, y, p), pr.bbox, 19, 15);
			this.dataX = D.X;
			this.dataY = D.Y;
		};
		const seeds = board.create('curve', [[0], [0]], {
			strokeColor: colors.blue,
			strokeWidth: 1.8,
			fixed: true,
			highlight: false
		});
		seeds.updateDataArray = function () {
			/** @type {number[]} */ const X = [];
			/** @type {number[]} */ const Y = [];
			for (const [x, y] of pr.seeds) {
				const o = orbit(x, y);
				X.push(...o.X, NaN);
				Y.push(...o.Y, NaN);
			}
			this.dataX = X;
			this.dataY = Y;
		};
		const mine = board.create('curve', [[0], [0]], {
			strokeColor: colors.red,
			strokeWidth: 3,
			fixed: true,
			highlight: false
		});
		mine.updateDataArray = function () {
			if (!picked) {
				this.dataX = [];
				this.dataY = [];
				return;
			}
			const o = orbit(picked[0], picked[1]);
			this.dataX = o.X;
			this.dataY = o.Y;
		};
		board.create('point', [() => (picked ? picked[0] : -1e4), () => (picked ? picked[1] : -1e4)], {
			name: '',
			size: 4,
			color: colors.red,
			fixed: true,
			showInfobox: false
		});
		for (let i = 0; i < 8; i++) {
			board.create('point', [() => (eqs[i] ? eqs[i].x : -1e4), () => (eqs[i] ? eqs[i].y : -1e4)], {
				name: '',
				size: 6,
				strokeColor: colors.ink,
				fillColor: () => (eqs[i] ? eqColor(eqs[i].type) : '#fff'),
				fixed: true,
				showInfobox: false
			});
		}
		board.create(
			'text',
			[
				() => pr.bbox[2] - (pr.bbox[2] - pr.bbox[0]) * 0.2,
				() => pr.bbox[3] + (pr.bbox[1] - pr.bbox[3]) * 0.04,
				() => pr.axes[0]
			],
			{ fontSize: 12, fixed: true }
		);
		board.create(
			'text',
			[
				() => pr.bbox[0] + (pr.bbox[2] - pr.bbox[0]) * 0.02,
				() => pr.bbox[1] - (pr.bbox[1] - pr.bbox[3]) * 0.04,
				() => pr.axes[1]
			],
			{ fontSize: 12, fixed: true }
		);
		board.on('down', (/** @type {any} */ e) => {
			const [x, y] = board.getUsrCoordsOfMouse(e);
			picked = [x, y];
		});
	}

	/** @param {any} board */
	function setupSeries(board) {
		for (const [k, col] of /** @type {[number, string][]} */ ([
			[0, colors.blue],
			[1, colors.red]
		])) {
			const c = board.create('curve', [[0], [0]], {
				strokeColor: col,
				strokeWidth: 2,
				fixed: true,
				highlight: false
			});
			c.updateDataArray = function () {
				this.dataX = series.t.map((t) => t / tMax);
				this.dataY = series.x.map((q) => q[k] / yMax);
			};
		}
		board.create(
			'segment',
			[
				[0, 0],
				[1, 0]
			],
			{ strokeColor: '#9aa3b2', strokeWidth: 1, fixed: true }
		);
		board.create(
			'segment',
			[
				[0, -1.1],
				[0, 1.1]
			],
			{ strokeColor: '#9aa3b2', strokeWidth: 1, fixed: true }
		);
		board.create('text', [0.97, -0.1, 't'], { fontSize: 12, fixed: true });
	}

	/** @param {number} i */
	function choose(i) {
		which = i;
		p = presets[i].param.value;
		picked = null;
	}
</script>

<div class="bar">
	{#each presets as q, i (q.id)}
		<button class:active={i === which} onclick={() => choose(i)}>{q.name}</button>
	{/each}
</div>
{#key which}
	<JSXBoard
		bbox={pr.bbox}
		height={380}
		{setup}
		deps={[p, picked]}
		caption="Click to start a trajectory (red). Equilibria: blue = stable, white = unstable, orange = saddle, purple = centre or undecided by linearisation."
	>
		<div class="eq"><Tex math={pr.tex(p)} /></div>
		<Slider
			label={pr.param.label}
			tex
			bind:value={p}
			min={pr.param.min}
			max={pr.param.max}
			step={pr.param.step}
		/>
		{#if eqs.length}
			<div class="eqs">
				{#each eqs as e, i (i)}
					<span>({fmt(e.x)}, {fmt(e.y)}): {e.type}</span>
				{/each}
			</div>
		{/if}
	</JSXBoard>
	<JSXBoard
		bbox={[-0.03, 1.15, 1.03, -1.15]}
		height={200}
		axis={false}
		setup={setupSeries}
		deps={[p, picked]}
		caption={`Time series of the red trajectory (or the first sample one): blue = ${pr.axes[0]}, red = ${pr.axes[1]} (scaled).`}
	/>
{/key}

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
	.eqs {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 1.2rem;
		font-size: 0.85rem;
		font-family: var(--font-mono);
		color: var(--text-muted);
		margin-top: 0.3rem;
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
