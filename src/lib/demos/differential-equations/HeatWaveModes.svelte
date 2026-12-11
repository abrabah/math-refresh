<!--
	@component
	Separation of variables on 0 ≤ x ≤ 1 with u(0, t) = u(1, t) = 0.
	Heat:  u = Σ bₙ e^{-(nπ)² t} sin(nπx).   Wave: u = Σ bₙ cos(nπ t) sin(nπx)  (α = c = 1).
	Pick the initial shape, the number of modes, and play time forwards.

	<HeatWaveModes mode="heat" />   or   <HeatWaveModes mode="wave" />
-->
<script>
	import { onMount, untrack } from 'svelte';
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { fmt } from './ode.js';

	let { mode = 'heat' } = $props();
	const heat = untrack(() => mode) === 'heat';

	const PI = Math.PI;
	const shapes = [
		{
			id: 'pluck',
			name: 'Plucked (triangle)',
			f: (/** @type {number} */ x) => (x < 0.3 ? x / 0.3 : (1 - x) / 0.7),
			b: (/** @type {number} */ n) => (2 * Math.sin(n * PI * 0.3)) / (n * n * PI * PI * 0.3 * 0.7)
		},
		{
			id: 'block',
			name: 'Hot middle (step)',
			f: (/** @type {number} */ x) => (x > 0.25 && x < 0.75 ? 1 : 0),
			b: (/** @type {number} */ n) =>
				(2 / (n * PI)) * (Math.cos((n * PI) / 4) - Math.cos((3 * n * PI) / 4))
		},
		{
			id: 'uniform',
			name: 'Uniform (u = 1)',
			f: (/** @type {number} */ x) => (x > 0 && x < 1 ? 1 : 0),
			b: (/** @type {number} */ n) => (n % 2 === 1 ? 4 / (n * PI) : 0)
		},
		{
			id: 'two',
			name: 'Two modes',
			f: (/** @type {number} */ x) => Math.sin(PI * x) + 0.5 * Math.sin(3 * PI * x),
			b: (/** @type {number} */ n) => (n === 1 ? 1 : n === 3 ? 0.5 : 0)
		}
	];

	let which = $state(heat ? 1 : 0);
	let N = $state(15);
	let t = $state(0);
	let playing = $state(false);
	let showModes = $state(false);
	const tMax = heat ? 0.3 : 2;
	const shape = $derived(shapes[which]);

	const timeFactor = (/** @type {number} */ n, /** @type {number} */ s) =>
		heat ? Math.exp(-n * n * PI * PI * s) : Math.cos(n * PI * s);
	const u = (/** @type {number} */ x, /** @type {number} */ s) => {
		let sum = 0;
		for (let n = 1; n <= N; n++) sum += shape.b(n) * timeFactor(n, s) * Math.sin(n * PI * x);
		return sum;
	};

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [(/** @type {number} */ x) => shape.f(x), 0, 1], {
			strokeColor: colors.gray,
			strokeWidth: 1.5,
			dash: 2
		});
		const modes = board.create('curve', [[0], [0]], {
			strokeColor: colors.orange,
			strokeWidth: 1.2,
			strokeOpacity: 0.8,
			fixed: true,
			highlight: false
		});
		modes.updateDataArray = function () {
			/** @type {number[]} */ const X = [];
			/** @type {number[]} */ const Y = [];
			if (showModes) {
				for (let n = 1; n <= Math.min(N, 6); n++) {
					const amp = shape.b(n) * timeFactor(n, t);
					if (Math.abs(shape.b(n)) < 1e-9) continue;
					for (let i = 0; i <= 200; i++) {
						X.push(i / 200);
						Y.push(amp * Math.sin((n * PI * i) / 200));
					}
					X.push(NaN);
					Y.push(NaN);
				}
			}
			this.dataX = X;
			this.dataY = Y;
		};
		const sol = board.create('curve', [[0], [0]], {
			strokeColor: colors.red,
			strokeWidth: 3,
			fixed: true,
			highlight: false
		});
		sol.updateDataArray = function () {
			const X = [];
			const Y = [];
			for (let i = 0; i <= 400; i++) {
				X.push(i / 400);
				Y.push(u(i / 400, t));
			}
			this.dataX = X;
			this.dataY = Y;
		};
		// the rod / string ends
		board.create('point', [0, 0], {
			name: '',
			size: 4,
			color: colors.ink,
			fixed: true,
			showInfobox: false
		});
		board.create('point', [1, 0], {
			name: '',
			size: 4,
			color: colors.ink,
			fixed: true,
			showInfobox: false
		});
		board.create('text', [0.96, -0.12, 'x'], { fontSize: 13, fixed: true });
	}

	onMount(() => {
		let raf = 0;
		let last = 0;
		/** @param {number} now */
		const tick = (now) => {
			if (playing && last) {
				// heat: 0.3 time units in ~6 s; wave: one period (2) in ~4 s
				t += (Math.min(0.05, (now - last) / 1000) * tMax) / (heat ? 6 : 4);
				if (t > tMax) {
					t = heat ? tMax : t - tMax;
					if (heat) playing = false;
				}
			}
			last = now;
			raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	});

	function play() {
		if (heat && t >= tMax) t = 0;
		playing = !playing;
	}
</script>

<div class="bar">
	{#each shapes as s, i (s.id)}
		<button class:active={i === which} onclick={() => (which = i)}>{s.name}</button>
	{/each}
</div>
<JSXBoard
	bbox={[-0.05, 1.45, 1.05, heat ? -0.25 : -1.45]}
	height={320}
	{setup}
	deps={[which, N, t, showModes]}
	caption={heat
		? 'Temperature along a rod whose ends are held at 0. Dashed: initial temperature. Red: Fourier solution at time t.'
		: 'A string fixed at both ends. Dashed: initial shape. Red: Fourier solution at time t.'}
>
	<div class="eq">
		{#if heat}
			<Tex math={`u(x,t) = \\sum_{n=1}^{${N}} b_n\\, e^{-n^2\\pi^2 t}\\sin(n\\pi x)`} />
		{:else}
			<Tex math={`u(x,t) = \\sum_{n=1}^{${N}} b_n\\, \\cos(n\\pi t)\\sin(n\\pi x)`} />
		{/if}
	</div>
	<Slider label="t" tex bind:value={t} min={0} max={tMax} step={tMax / 600} digits={3} />
	<Slider label="modes N" bind:value={N} min={1} max={60} step={1} />
	<div class="row">
		<button onclick={play}>{playing ? 'Pause' : 'Play'}</button>
		<label><input type="checkbox" bind:checked={showModes} /> show the first modes</label>
		<span>
			<Tex
				math={`b_1 = ${fmt(shape.b(1), 3)},\\; b_2 = ${fmt(shape.b(2), 3)},\\; b_3 = ${fmt(shape.b(3), 3)}`}
			/>
		</span>
	</div>
</JSXBoard>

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
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		align-items: center;
		font-size: 0.9rem;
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
