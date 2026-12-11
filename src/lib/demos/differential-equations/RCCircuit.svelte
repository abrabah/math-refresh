<!--
	@component
	Capacitor voltage in an RC circuit: RC·v' + v = Vs(t), integrated with RK4.
	Choose the source (step, square wave, sine) and set R and C; the time constant τ = RC
	is marked for the step input.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { solveScalar, fmt } from './ode.js';

	let R = $state(2); // kΩ
	let C = $state(1); // µF  -> τ in ms
	let source = $state('step');
	const tau = $derived(R * C);
	const tmax = 20;
	const V = 5;

	/** @param {number} t */
	function Vs(t) {
		if (t < 0) return 0;
		if (source === 'step') return V;
		if (source === 'square') return Math.floor(t / 5) % 2 === 0 ? V : 0; // period 10 ms
		return V * Math.sin((2 * Math.PI * t) / 5); // period 5 ms
	}

	const sol = $derived.by(() => {
		const f = (/** @type {number} */ t, /** @type {number} */ v) => (Vs(t) - v) / tau;
		return solveScalar(f, 0, 0, tmax, { steps: 1600 });
	});

	/** @param {any} board */
	function setup(board) {
		const src = board.create('curve', [[0], [0]], {
			strokeColor: colors.gray,
			strokeWidth: 1.8,
			dash: 2,
			fixed: true,
			highlight: false
		});
		src.updateDataArray = function () {
			/** @type {number[]} */ const X = [];
			/** @type {number[]} */ const Y = [];
			for (let i = 0; i <= 1000; i++) {
				const t = (tmax * i) / 1000;
				X.push(t);
				Y.push(Vs(t));
			}
			this.dataX = X;
			this.dataY = Y;
		};
		const vc = board.create('curve', [[0], [0]], {
			strokeColor: colors.blue,
			strokeWidth: 2.8,
			fixed: true,
			highlight: false
		});
		vc.updateDataArray = function () {
			this.dataX = sol.t;
			this.dataY = sol.y;
		};
		// tangent at t = 0 reaches V at t = τ (step only)
		const tan = board.create('curve', [[0], [0]], {
			strokeColor: colors.red,
			strokeWidth: 1.5,
			dash: 1,
			fixed: true,
			highlight: false
		});
		tan.updateDataArray = function () {
			const on = source === 'step';
			this.dataX = on ? [0, tau, tau] : [];
			this.dataY = on ? [0, V, 0] : [];
		};
		board.create('point', [() => (source === 'step' ? tau : -10), () => V * (1 - Math.exp(-1))], {
			name: '63%',
			size: 3,
			color: colors.red,
			fixed: true,
			label: { offset: [8, -10] }
		});
		board.create('text', [tmax - 3.5, -0.9, 't (ms)'], { fontSize: 12, fixed: true });
	}
</script>

<JSXBoard
	bbox={[-1, 7, tmax + 0.5, -6]}
	height={340}
	{setup}
	deps={[R, C, source]}
	caption="Dashed grey: source voltage. Blue: capacitor voltage. For the step, the red tangent at t = 0 reaches the final value exactly at t = τ."
>
	<div class="row">
		{#each [['step', 'Step 5 V'], ['square', 'Square wave'], ['sine', 'Sine wave']] as [id, label] (id)}
			<button class:active={source === id} onclick={() => (source = id)}>{label}</button>
		{/each}
		<span class="tau"><Tex math={`\\tau = RC = ${fmt(tau, 2)}\\text{ ms}`} /></span>
	</div>
	<Slider label="R" bind:value={R} min={0.2} max={10} step={0.1} unit=" kΩ" />
	<Slider label="C" bind:value={C} min={0.1} max={1} step={0.01} unit=" µF" />
</JSXBoard>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 0.3rem;
		font-size: 0.9rem;
	}
	.tau {
		margin-left: auto;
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
